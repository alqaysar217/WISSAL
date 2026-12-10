
import { onDocumentCreated } from "firebase-functions/v2/firestore";
import * as admin from "firebase-admin";
import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

admin.initializeApp();

/**
 * دالة سحابية متطورة لمعالجة البلاغات الجديدة.
 * تضمن توليد الرقم المرجعي الرسمي، ثم إضافة رد الذكاء الاصطناعي كحدث (Event) وإرسال الإشعارات.
 */
export const onComplaintCreated = onDocumentCreated("complaints/{complaintId}", async (event) => {
  const snapshot = event.data;
  if (!snapshot) return;

  const data = snapshot.data();
  const db = admin.firestore();
  const complaintId = event.params.complaintId;

  // التأكد من عدم تكرار المعالجة
  if (data.referenceNumber && !data.referenceNumber.startsWith("TEMP-")) return;

  try {
    const currentYear = new Date().getFullYear();
    const counterRef = db.doc("settings/counters");

    // 1. توليد الرقم المرجعي الرسمي فوراً عبر Transaction
    const officialRefNumber = await db.runTransaction(async (transaction) => {
      const counterDoc = await transaction.get(counterRef);
      let count = 1;

      if (counterDoc.exists()) {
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
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });

      return generatedRef;
    });

    // 2. إضافة حدث الإنشاء في التايم لاين
    await snapshot.ref.collection("events").add({
      type: 'CREATE',
      actorId: 'system',
      actorName: 'نظام وصال',
      actorType: 'SYSTEM',
      descriptionAr: `تم تسجيل البلاغ بنجاح بالرقم: ${officialRefNumber}`,
      descriptionEn: `Ticket registered with Ref: ${officialRefNumber}`,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    // 3. إشعار القسم المختص
    await db.collection("notifications").add({
      targetDepartment: data.assignedDepartment || 'customer_service',
      titleAr: `بلاغ جديد: ${officialRefNumber}`,
      titleEn: `New Ticket: ${officialRefNumber}`,
      bodyAr: `وارد من ${data.customerName} بانتظار المراجعة.`,
      bodyEn: `From ${data.customerName} pending review.`,
      type: 'STATUS',
      complaintId: complaintId,
      isRead: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });

    // 4. محرك "وصال الذكي" (كتلة مستقلة لضمان الاستقرار)
    try {
      const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENAI_API_KEY || process.env.GOOGLE_API_KEY || "";
      
      if (apiKey) {
        const ai = genkit({
          plugins: [googleAI({ apiKey })],
        });

        const knowledgeSnap = await db.doc("settings/knowledge").get();
        const context = knowledgeSnap.exists ? knowledgeSnap.data()?.sourceText || "" : "بنك بن دول: خدمات مصرفية إسلامية رائدة.";

        const prompt = `أنت "وصال الذكي"، المساعد الافتراضي لـ "بنك بن دول الإسلامي".
        بناءً على معلومات البنك: ${context}
        رد على بلاغ العميل التالي بمهنية عالية: ${data.description}`;

        const aiResponse = await ai.generate({ 
          model: 'googleai/gemini-1.5-flash',
          prompt, 
          config: { temperature: 0.2 } 
        });

        const responseText = aiResponse.text;

        if (responseText) {
          // إضافة الرد كحدث MESSAGE من AI
          await snapshot.ref.collection("events").add({
            type: 'MESSAGE',
            actorId: 'wissal-ai',
            actorName: 'وصال الذكي',
            actorType: 'AI',
            descriptionAr: responseText,
            descriptionEn: responseText,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
          });

          // إشعار العميل برد المساعد الذكي
          await db.collection("notifications").add({
            userId: data.customerId,
            titleAr: `رد وصال الذكي: ${officialRefNumber}`,
            titleEn: `Smart Assistant Reply: ${officialRefNumber}`,
            bodyAr: `قام المساعد الذكي بالرد على استفسارك الآن.`,
            bodyEn: `The smart assistant has replied to your inquiry.`,
            type: 'MESSAGE',
            complaintId: complaintId,
            isRead: false,
            createdAt: admin.firestore.FieldValue.serverTimestamp()
          });
        }
      }
    } catch (aiErr) {
      console.error("AI Generation Error:", aiErr);
    }

  } catch (error) {
    console.error("Critical Failure in onComplaintCreated:", error);
  }
});
