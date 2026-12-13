import { onDocumentCreated } from "firebase-functions/v2/firestore";
import * as admin from "firebase-admin";

if (!admin.apps.length) {
  admin.initializeApp();
}

/**
 * محرك وصال السحابي المطور.
 * يتولى توليد الأرقام المرجعية الرسمية وإرسال التنبيهات الإدارية للأقسام.
 * ملاحظة: التوثيق الأولي (CREATE) يتم الآن عبر واجهة المستخدم لضمان ظهور اسم العميل فورياً.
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

      // 1. تحديث الرقم المرجعي الرسمي للبلاغ
      transaction.update(snapshot.ref, {
        referenceNumber: generatedRef,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });

      // 2. إرسال تنبيه آلي للقسم المسؤول (موجه للمستلم فقط إذا كان مسنداً، أو عام للقسم)
      const targetDept = data.assignedDepartment || 'customer_service';

      const notificationRef = db.collection("notifications").doc();
      transaction.set(notificationRef, {
        targetDepartment: data.assignedTo ? null : targetDept,
        userId: data.assignedTo || null,
        recipientType: 'STAFF',
        flow: 'CUSTOMER_CS',
        titleAr: `بلاغ وارد: ${generatedRef}`,
        titleEn: `Ticket Received: ${generatedRef}`,
        bodyAr: `تم استلام بلاغ من العميل ${data.customerName} بانتظار المتابعة.`,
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
    console.error("Critical Failure in Cloud Function Reference Generation:", error);
  }
});
