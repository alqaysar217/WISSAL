import { onDocumentCreated } from "firebase-functions/v2/firestore";
import * as admin from "firebase-admin";

if (!admin.apps.length) {
  admin.initializeApp();
}

/**
 * محرك وصال السحابي المطور.
 * يتولى توليد الأرقام المرجعية الرسمية وتوثيق أحداث التأسيس للعملاء.
 */
export const onComplaintCreated = onDocumentCreated("complaints/{complaintId}", async (event) => {
  const snapshot = event.data;
  if (!snapshot) return;

  const data = snapshot.data();
  const db = admin.firestore();
  const complaintId = event.params.complaintId;

  // الحماية من التكرار (الأرقام المرجعية الرسمية تبدأ بـ WD-)
  if (data.referenceNumber && data.referenceNumber.startsWith("WD-")) return;

  try {
    const currentYear = new Date().getFullYear();
    const counterRef = db.doc("settings/counters");

    await db.runTransaction(async (transaction) => {
      const counterDoc = await transaction.get(counterRef);
      let count = 1;

      if (counterDoc.exists) {
        const counterData = counterDoc.data();
        if (counterData?.lastYear === currentYear) {
          count = (counterData.complaintsCount || 0) + 1;
        }
      }

      const generatedRef = `WD-${currentYear}-${count.toString().padStart(4, "0")}`;

      transaction.set(counterRef, {
        complaintsCount: count,
        lastYear: currentYear,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      }, { merge: true });

      // 1. تحديث الرقم المرجعي
      transaction.update(snapshot.ref, {
        referenceNumber: generatedRef,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });

      // 2. توثيق هوية المنشئ (العميل) في السجل إذا لم يكن موجوداً
      // نستخدم معرفاً ثابتاً للمستند لضمان عدم التكرار (Idempotency)
      const eventRef = snapshot.ref.collection("events").doc("INITIAL_CREATE");
      transaction.set(eventRef, {
        type: 'CREATE',
        actorId: data.customerId || 'wissal-customer',
        actorName: data.customerName || 'عميل وصال',
        actorType: 'CUSTOMER',
        descriptionAr: `المُنشئ: ${data.customerName || 'عميل'} (تم تقديم البلاغ عبر تطبيق وصال)`,
        descriptionEn: `Raised by: ${data.customerName || 'Customer'} (Submitted via Wissal App)`,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      // 3. إرسال تنبيه آلي للقسم المسؤول
      const notificationRef = db.collection("notifications").doc();
      transaction.set(notificationRef, {
        targetDepartment: data.assignedDepartment || 'customer_service',
        recipientType: 'STAFF',
        flow: 'CUSTOMER_CS',
        titleAr: `بلاغ جديد وارد: ${generatedRef}`,
        titleEn: `New Complaint Received: ${generatedRef}`,
        bodyAr: `تم استلام بلاغ جديد من العميل ${data.customerName} بانتظار المراجعة والفرز.`,
        bodyEn: `New complaint received from ${data.customerName} pending review.`,
        type: 'TRANSFER',
        complaintId: complaintId,
        actorId: 'wissal-cloud',
        isRead: false,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });

      return generatedRef;
    });

  } catch (error) {
    console.error("Critical Failure in Cloud Function:", error);
  }
});
