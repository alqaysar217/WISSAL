import { onDocumentCreated } from "firebase-functions/v2/firestore";
import * as admin from "firebase-admin";

if (!admin.apps.length) {
  admin.initializeApp();
}

/**
 * محرك وصال السحابي المطور.
 * يتولى توليد الأرقام المرجعية الرسمية وإرسال التنبيهات الإدارية العامة للأقسام.
 */
export const onComplaintCreated = onDocumentCreated("complaints/{complaintId}", async (event) => {
  const snapshot = event.data;
  if (!snapshot) return;

  const data = snapshot.data();
  const db = admin.firestore();
  const complaintId = event.params.complaintId;

  // التأكد من عدم معالجة البلاغ مرتين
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

      // 1. تحديث العداد
      transaction.set(counterRef, {
        complaintsCount: count,
        lastYear: currentYear,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      }, { merge: true });

      // 2. تحديث البلاغ بالرقم الرسمي
      transaction.update(snapshot.ref, {
        referenceNumber: generatedRef,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });

      // 3. إضافة حدث نظام يوثق توليد الرقم
      const eventRef = snapshot.ref.collection("events").doc();
      transaction.set(eventRef, {
        type: 'SYSTEM',
        actorId: 'wissal-cloud',
        actorName: 'نظام وصال السحابي',
        actorType: 'SYSTEM',
        descriptionAr: `تم توليد الرقم المرجعي الرسمي: ${generatedRef}`,
        descriptionEn: `Official Reference Number generated: ${generatedRef}`,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      // 4. إرسال تنبيه عام للقسم في مجموعة publicNotifications
      const targetDept = data.assignedDepartment || 'customer_service';
      const notificationRef = db.collection("publicNotifications").doc();
      
      transaction.set(notificationRef, {
        targetDepartment: targetDept,
        recipientType: 'STAFF',
        flow: 'CUSTOMER_CS',
        titleAr: `بلاغ وارد جديد: ${generatedRef}`,
        titleEn: `New Ticket Received: ${generatedRef}`,
        bodyAr: `تم استلام بلاغ من العميل ${data.customerName} بانتظار المراجعة.`,
        bodyEn: `New ticket received from ${data.customerName} pending review.`,
        type: 'TRANSFER',
        complaintId: complaintId,
        actorId: 'wissal-cloud',
        isRead: false,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });
    });

  } catch (error) {
    console.error("Critical Failure in Cloud Function:", error);
  }
});
