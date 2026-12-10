
import { onDocumentCreated } from "firebase-functions/v2/firestore";
import * as admin from "firebase-admin";
import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

if (!admin.apps.length) {
  admin.initializeApp();
}

/**
 * محرك وصال السحابي المطور (V2).
 * المهام: 
 * 1. توليد الرقم المرجعي الرسمي (WD-YYYY-XXXX).
 * 2. التحليل الذكي: تحديد الأولوية (Priority) والقسم (Category).
 * 3. الرد الآلي المهني بناءً على سياسات البنك.
 */
export const onComplaintCreated = onDocumentCreated("complaints/{complaintId}", async (event) => {
  const snapshot = event.data;
  if (!snapshot) return;

  const data = snapshot.data();
  const db = admin.firestore();
  const complaintId = event.params.complaintId;

  // الحماية من التكرار اللانهائي (فقط للبلاغات المؤقتة)
  if (data.referenceNumber && !data.referenceNumber.startsWith("T-")) return;

  try {
    const currentYear = new Date().getFullYear();
    const counterRef = db.doc("settings/counters");

    // الخطوة 1: توليد الرقم المرجعي الرسمي عبر Transaction لضمان التسلسل وعدم التكرار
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
      descriptionAr: `تم تسجيل البلاغ رسمياً بالرقم المرجعي: ${officialRefNumber}`,
      descriptionEn: `Ticket registered with Ref: ${officialRefNumber}`,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    // الخطوة 2: استدعاء وصال الذكي للتحليل والرد الفوري
    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENAI_API_KEY || process.env.GOOGLE_API_KEY || "";
    
    if (apiKey) {
      try {
        const ai = genkit({
          plugins: [googleAI({ apiKey })],
        });

        const knowledgeSnap = await db.doc("settings/knowledge").get();
        const bankPolicy = knowledgeSnap.exists ? knowledgeSnap.data()?.sourceText || "" : "سياسة بنك بن دول: تقديم خدمات مصرفية إسلامية آمنة.";

        const prompt = `أنت "وصال الذكي"، المساعد الافتراضي الرسمي لبنك بن دول الإسلامي.
        المهمة: قم بالرد على بلاغ العميل التالي بأسلوب مصرفي مهذب ومهني.
        1. إذا كان البلاغ يتضمن كلمات (سرقة، اختراق، احتيال، فقدان بطاقة)، صنف الحالة بأنها حرجة جداً.
        2. اكتب رداً يطمئن العميل بأننا استلمنا بلاغه وسنقوم بالمعالجة.
        3. لا تستخدم الرموز التعبيرية.
        
        سياسة البنك: ${bankPolicy}
        بلاغ العميل: ${data.description}`;

        const aiResponse = await ai.generate({ 
          model: 'googleai/gemini-1.5-flash',
          prompt, 
          config: { temperature: 0.2 } 
        });

        const responseText = aiResponse.text;

        if (responseText) {
          // تحديث الأولوية ذكياً
          let suggestedPriority = 'MEDIUM';
          const desc = data.description.toLowerCase();
          if (desc.includes('سرقة') || desc.includes('اختراق') || desc.includes('احتيال') || desc.includes('فقدان')) {
            suggestedPriority = 'CRITICAL';
          }

          await snapshot.ref.update({
            priority: suggestedPriority,
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
          });

          // إضافة رد المساعد الذكي في التايم لاين
          await snapshot.ref.collection("events").add({
            type: 'MESSAGE',
            actorId: 'wissal-ai',
            actorName: 'وصال الذكي',
            actorType: 'AI',
            descriptionAr: responseText,
            descriptionEn: responseText,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
          });

          // إرسال إشعار فوري للعميل
          await db.collection("notifications").add({
            userId: data.customerId,
            titleAr: `رد وصال الذكي: ${officialRefNumber}`,
            titleEn: `AI Reply: ${officialRefNumber}`,
            bodyAr: `قام المساعد الذكي بالرد على استفسارك، يرجى مراجعة التفاصيل.`,
            bodyEn: `The smart assistant has replied to your ticket.`,
            type: 'MESSAGE',
            complaintId: complaintId,
            isRead: false,
            createdAt: admin.firestore.FieldValue.serverTimestamp()
          });
        }
      } catch (aiErr) {
        console.error("AI Generation Failure:", aiErr);
      }
    }

  } catch (error) {
    console.error("Cloud Function Critical Failure:", error);
  }
});
