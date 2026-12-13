import { onDocumentCreated } from "firebase-functions/v2/firestore";
import * as admin from "firebase-admin";

if (!admin.apps.length) {
  admin.initializeApp();
}

/**
 * محرك وصال السحابي المطور.
 * يتولى توليد الأرقام المرجعية الرسمية وإرسال التنبيهات الأولية للأقسام.
 * ملاحظة: التوثيق الأولي (حدث التأسيس) يتم الآن عبر واجهة المستخدم لضمان السرعة والدقة.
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

      // 2. إرسال تنبيه آلي للقسم المسؤول (تنبيه عام للقسم)
      // نتحقق أولاً من وجود قسم معين، وإلا نرسله لخدمة العملاء
      const targetDept = data.assignedDepartment || 'customer_service';

      const notificationRef = db.collection("notifications").doc();
      transaction.set(notificationRef, {
        targetDepartment: targetDept,
        recipientType: 'STAFF',
        flow: 'CUSTOMER_CS',
        titleAr: `بلاغ جديد وارد: ${generatedRef}`,
        titleEn: `New Complaint Received: ${generatedRef}`,
        bodyAr: `تم استلام بلاغ جديد من العميل ${data.customerName} بانتظار المراجعة والفرز.`,
        bodyEn: `New complaint received from ${data.customerName} pending review.`,
        type: 'TRANSFER',
        complaintId: complaintId,
        actorId: 'wissal-cloud', // معرف النظام السحابي لمنع التكرار
        isRead: false,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });

      return generatedRef;
    });

  } catch (error) {
    console.error("Critical Failure in Cloud Function Reference Generation:", error);
  }
});
