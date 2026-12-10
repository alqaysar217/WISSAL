
import { onDocumentCreated } from "firebase-functions/v2/firestore";
import * as admin from "firebase-admin";
import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

admin.initializeApp();

/**
 * دالة سحابية تعمل عند إنشاء بلاغ جديد.
 * تتولى:
 * 1. توليد الرقم المرجعي المتسلسل فوراً.
 * 2. استدعاء المساعد الذكي (AI) للرد.
 * 3. إرسال التنبيهات للعميل والموظفين.
 */
export const onComplaintCreated = onDocumentCreated("complaints/{complaintId}", async (event) => {
  const snapshot = event.data;
  if (!snapshot) return;

  const data = snapshot.data();
  const db = admin.firestore();
  const complaintId = event.params.complaintId;

  // التأكد من عدم تكرار المعالجة
  if (data.referenceNumber && !data.referenceNumber.startsWith("TEMP-")) return;

  const currentYear = new Date().getFullYear();
  const counterRef = db.doc("settings/counters");

  try {
    // 1. توليد الرقم المرجعي فوراً (الأولوية القصوى لتحديث الواجهة)
    const refNumber = await db.runTransaction(async (transaction) => {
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

    console.log(`Generated Ref: ${refNumber} for ${complaintId}`);

    // 2. توثيق حدث الإنشاء في التايم لاين
    await snapshot.ref.collection("events").add({
      type: 'CREATE',
      actorId: 'wissal-cloud',
      actorName: 'نظام وصال السحابي',
      actorType: 'SYSTEM',
      descriptionAr: `تم تأسيس البلاغ بنجاح وتوليد الرقم المرجعي: ${refNumber}`,
      descriptionEn: `Complaint established with Ref: ${refNumber}`,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    // 3. استدعاء الذكاء الاصطناعي (في بلوك مستقل لضمان عدم تعطيل الوظيفة)
    try {
      const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENAI_API_KEY || process.env.GOOGLE_API_KEY || "";
      
      if (apiKey) {
        const ai = genkit({
          plugins: [googleAI({ apiKey })],
          model: 'googleai/gemini-1.5-flash',
        });

        // جلب سياق البنك
        const knowledgeSnap = await db.doc("settings/knowledge").get();
        const context = knowledgeSnap.exists ? knowledgeSnap.data()?.sourceText || "" : "";

        const prompt = `أنت "وصال الذكي"، المساعد الافتراضي لـ "بنك بن دول الإسلامي".
        أجب باختصار ومهنية على استفسار العميل التالي بناءً على معلومات البنك:
        [معلومات البنك]: ${context}
        [سؤال العميل]: ${data.description}`;

        const aiResponse = await ai.generate({ prompt, config: { temperature: 0.1 } });
        const responseText = aiResponse?.text || aiResponse?.output?.text;

        if (responseText) {
          await snapshot.ref.collection("events").add({
            type: 'MESSAGE',
            actorId: 'wissal-ai',
            actorName: 'وصال الذكي',
            actorType: 'AI',
            descriptionAr: responseText,
            descriptionEn: responseText,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
          });

          // إشعار العميل برد الـ AI
          await db.collection("notifications").add({
            userId: data.customerId,
            titleAr: `رد جديد من وصال الذكي: ${refNumber}`,
            titleEn: `New AI Response: ${refNumber}`,
            bodyAr: `قام المساعد الذكي بالرد على استفسارك الآن.`,
            bodyEn: `Smart assistant responded to your query.`,
            type: 'MESSAGE',
            complaintId: complaintId,
            isRead: false,
            createdAt: admin.firestore.FieldValue.serverTimestamp()
          });
        }
      }
    } catch (aiErr) {
      console.error("AI Error:", aiErr);
    }

    // 4. إشعار الموظفين بوجود بلاغ جديد
    await db.collection("notifications").add({
      targetDepartment: data.assignedDepartment || 'customer_service',
      titleAr: `بلاغ وارد: ${refNumber}`,
      titleEn: `New Complaint: ${refNumber}`,
      bodyAr: `بلاغ جديد من ${data.customerName} بانتظار المعالجة.`,
      bodyEn: `New complaint from ${data.customerName}.`,
      type: 'STATUS',
      complaintId: complaintId,
      isRead: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });

  } catch (error) {
    console.error("Critical Function Failure:", error);
  }
});
