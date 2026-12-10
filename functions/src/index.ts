
import { onDocumentCreated } from "firebase-functions/v2/firestore";
import * as admin from "firebase-admin";
import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

if (!admin.apps.length) {
  admin.initializeApp();
}

/**
 * محرك وصال السحابي المطور (V3).
 * المهام: 
 * 1. توليد الرقم المرجعي الرسمي (WD-YYYY-XXXX) فوراً.
 * 2. التحليل الذكي: إذا كان استفساراً عاماً يجيب من قاعدة المعرفة.
 * 3. التوجيه الإداري: إذا كانت مشكلة فنية، يوجهها لـ "خدمة العملاء" حصراً مع تحديد الأولوية.
 */
export const onComplaintCreated = onDocumentCreated("complaints/{complaintId}", async (event) => {
  const snapshot = event.data;
  if (!snapshot) return;

  const data = snapshot.data();
  const db = admin.firestore();
  const complaintId = event.params.complaintId;

  // الحماية من التكرار اللانهائي
  if (data.referenceNumber && !data.referenceNumber.startsWith("T-")) return;

  try {
    const currentYear = new Date().getFullYear();
    const counterRef = db.doc("settings/counters");

    // الخطوة 1: توليد الرقم المرجعي الرسمي (يجب أن يكون سريعاً جداً)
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
        assignedDepartment: 'customer_service', // التوجيه الافتراضي لخدمة العملاء دائماً
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });

      return generatedRef;
    });

    // تسجيل حدث التأسيس
    await snapshot.ref.collection("events").add({
      type: 'CREATE',
      actorId: 'system',
      actorName: 'نظام وصال',
      actorType: 'SYSTEM',
      descriptionAr: `تم تسجيل البلاغ بالرقم المرجعي: ${officialRefNumber} وتحويله لمركز خدمة العملاء للمراجعة.`,
      descriptionEn: `Ticket registered with Ref: ${officialRefNumber} and routed to Customer Service.`,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    // الخطوة 2: استدعاء وصال الذكي للتحليل (عملية منفصلة لضمان السرعة)
    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENAI_API_KEY || process.env.GOOGLE_API_KEY || "";
    
    if (apiKey) {
      try {
        const ai = genkit({
          plugins: [googleAI({ apiKey })],
        });

        // جلب قاعدة المعرفة والأسئلة الشائعة
        const knowledgeSnap = await db.doc("settings/knowledge").get();
        const faqsSnap = await db.collection("faqs").where("status", "==", "active").get();
        
        let bankContext = knowledgeSnap.exists ? knowledgeSnap.data()?.sourceText || "" : "";
        faqsSnap.forEach(doc => {
          const faq = doc.data();
          bankContext += `\nس: ${faq.question}\nج: ${faq.answer}\n`;
        });

        const prompt = `أنت "وصال الذكي"، المساعد الافتراضي لبنك بن دول الإسلامي.
        المهمة: تحليل بلاغ العميل التالي والرد عليه بسرعة.
        
        قواعد العمل:
        1. إذا كان البلاغ "استفسار عام" موجودة إجابته في قاعدة المعرفة أدناه، أجب عليه فوراً بأسلوب مهذب.
        2. إذا كان البلاغ "مشكلة فنية أو مالية" تتطلب تدخل موظف:
           - قل للعميل: "تم استلام بلاغكم بنجاح ووجهناه للمختصين في خدمة العملاء للمراجعة والحل."
           - صنف الحالة: (CRITICAL للسرقة/الاحتيال، HIGH للمشاكل المالية الكبيرة، MEDIUM للبقية).
           - أجب بكلمة [HUMAN_REQUIRED] في نهاية ردك ليعرف النظام ذلك.

        قاعدة المعرفة:
        ${bankContext || "سياسة البنك: تقديم خدمات إسلامية آمنة."}

        بلاغ العميل:
        ${data.description}`;

        const aiResponse = await ai.generate({ 
          model: 'googleai/gemini-1.5-flash',
          prompt, 
          config: { temperature: 0.1 } 
        });

        const responseText = aiResponse.text;

        if (responseText) {
          // تحديث الأولوية بناءً على تحليل النص
          let suggestedPriority = 'MEDIUM';
          if (data.description.includes('سرقة') || data.description.includes('احتيال') || data.description.includes('اختراق')) {
            suggestedPriority = 'CRITICAL';
          } else if (data.description.includes('رصيد') || data.description.includes('مبلغ')) {
            suggestedPriority = 'HIGH';
          }

          await snapshot.ref.update({
            priority: suggestedPriority,
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
          });

          // إضافة رد المساعد الذكي
          await snapshot.ref.collection("events").add({
            type: 'MESSAGE',
            actorId: 'wissal-ai',
            actorName: 'وصال الذكي',
            actorType: 'AI',
            descriptionAr: responseText.replace('[HUMAN_REQUIRED]', '').trim(),
            descriptionEn: responseText.replace('[HUMAN_REQUIRED]', '').trim(),
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
          });

          // إشعار العميل
          await db.collection("notifications").add({
            userId: data.customerId,
            titleAr: `رد وصال الذكي: ${officialRefNumber}`,
            titleEn: `AI Reply: ${officialRefNumber}`,
            bodyAr: `قام المساعد الذكي بالرد على بلاغكم، يرجى مراجعة التايم لاين.`,
            bodyEn: `The smart assistant has replied to your ticket.`,
            type: 'MESSAGE',
            complaintId: complaintId,
            isRead: false,
            createdAt: admin.firestore.FieldValue.serverTimestamp()
          });
        }
      } catch (aiErr) {
        console.error("AI Analysis Failed:", aiErr);
      }
    }

  } catch (error) {
    console.error("Critical Failure in Cloud Function:", error);
  }
});
