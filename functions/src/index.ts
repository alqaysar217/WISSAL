import { onDocumentCreated } from "firebase-functions/v2/firestore";
import * as admin from "firebase-admin";

if (!admin.apps.length) {
  admin.initializeApp();
}

/**
 * محرك وصال السحابي المطور.
 * يتولى توليد الأرقام المرجعية الرسمية دون التدخل في ملكية الأقسام المحددة يدوياً.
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

    // توليد الرقم المرجعي الرسمي (Atomic Transaction)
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

      // تحديث الرقم فقط والحفاظ على القسم الذي حدده الموظف في الواجهة
      transaction.update(snapshot.ref, {
        referenceNumber: generatedRef,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });

      return generatedRef;
    });

  } catch (error) {
    console.error("Critical Failure in Cloud Function:", error);
  }
});
