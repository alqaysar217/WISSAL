import { onDocumentCreated } from "firebase-functions/v2/firestore";
import * as admin from "firebase-admin";

if (!admin.apps.length) {
  admin.initializeApp();
}

/**
 * محرك وصال السحابي المطور.
 * يقوم بتوثيق هوية المنشئ (العميل) بشكل رسمي في سجل الأحداث.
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
        assignedDepartment: 'customer_service',
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });

      return generatedRef;
    });

    // تسجيل حدث التأسيس الرسمي: المُنشئ هو العميل
    const customerName = data.customerName || 'عميل وصال';
    await snapshot.ref.collection("events").add({
      type: 'CREATE',
      actorId: data.customerId || 'customer',
      actorName: customerName,
      actorType: 'CUSTOMER',
      descriptionAr: `المُنشئ: ${customerName} (تم استلام البلاغ برقم مرجعي: ${officialRefNumber})`,
      descriptionEn: `Raised by: ${customerName} (Complaint received with Ref: ${officialRefNumber})`,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    // إرسال إشعار لموظفي خدمة العملاء
    await db.collection("notifications").add({
      targetDepartment: 'customer_service',
      recipientType: 'STAFF',
      flow: 'CUSTOMER_CS',
      titleAr: `بلاغ وارد جديد: ${officialRefNumber}`,
      titleEn: `New Incoming Ticket: ${officialRefNumber}`,
      bodyAr: `قام العميل ${customerName} برفع بلاغ جديد بانتظار الفرز.`,
      bodyEn: `Customer ${customerName} raised a new ticket.`,
      type: 'TRANSFER',
      complaintId: complaintId,
      isRead: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });

  } catch (error) {
    console.error("Critical Failure in Cloud Function:", error);
  }
});
