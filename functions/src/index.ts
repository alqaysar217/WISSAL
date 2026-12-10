
import { onDocumentCreated } from "firebase-functions/v2/firestore";
import * as admin from "firebase-admin";

if (!admin.apps.length) {
  admin.initializeApp();
}

/**
 * محرك وصال السحابي المطور.
 * يقتصر عمل الخادم هنا على توليد الأرقام المرجعية الرسمية وتوجيه البلاغ لخدمة العملاء.
 * الذكاء الاصطناعي يعمل الآن من الواجهة الأمامية لضمان السرعة القصوى.
 */
export const onComplaintCreated = onDocumentCreated("complaints/{complaintId}", async (event) => {
  const snapshot = event.data;
  if (!snapshot) return;

  const data = snapshot.data();
  const db = admin.firestore();
  const complaintId = event.params.complaintId;

  // الحماية من التكرار اللانهائي (الأرقام المؤقتة تبدأ بـ T-)
  if (data.referenceNumber && !data.referenceNumber.startsWith("T-")) return;

  try {
    const currentYear = new Date().getFullYear();
    const counterRef = db.doc("settings/counters");

    // الخطوة 1: توليد الرقم المرجعي الرسمي (Atomic Transaction)
    const officialRefNumber = await db.runTransaction(async (transaction) => {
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

      transaction.update(snapshot.ref, {
        referenceNumber: generatedRef,
        assignedDepartment: 'customer_service', // التوجيه لخدمة العملاء دائماً كما طلبت
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });

      return generatedRef;
    });

    // تسجيل حدث التأسيس الرسمي في التايم لاين
    await snapshot.ref.collection("events").add({
      type: 'CREATE',
      actorId: 'system',
      actorName: 'نظام وصال',
      actorType: 'SYSTEM',
      descriptionAr: `تم تسجيل البلاغ رسمياً بالرقم المرجعي: ${officialRefNumber} وتحويله لمركز خدمة العملاء للمراجعة.`,
      descriptionEn: `Ticket registered officially with Ref: ${officialRefNumber}.`,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    // إرسال إشعار لموظفي خدمة العملاء
    await db.collection("notifications").add({
      targetDepartment: 'customer_service',
      titleAr: `بلاغ وارد جديد: ${officialRefNumber}`,
      titleEn: `New Incoming Ticket: ${officialRefNumber}`,
      bodyAr: `تم استلام بلاغ جديد من العميل ${data.customerName || '...'} بانتظار الفرز والمعالجة.`,
      bodyEn: `New ticket received from ${data.customerName || '...'} pending review.`,
      type: 'TRANSFER',
      complaintId: complaintId,
      isRead: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });

  } catch (error) {
    console.error("Critical Failure in Cloud Function:", error);
  }
});
