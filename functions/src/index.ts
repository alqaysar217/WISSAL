import { onDocumentCreated } from "firebase-functions/v2/firestore";
import * as admin from "firebase-admin";
import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

admin.initializeApp();

/**
 * تهيئة محرك الذكاء الاصطناعي "وصال" في الخادم السحابي
 */
const ai = genkit({
  plugins: [googleAI()],
  model: 'googleai/gemini-1.5-flash',
});

/**
 * دالة سحابية تعمل عند إنشاء بلاغ جديد.
 * تتولى:
 * 1. توليد الرقم المرجعي المتسلسل.
 * 2. إرسال التنبيهات الفورية.
 * 3. استدعاء المساعد الذكي (AI) للرد الفوري في المسار الإجرائي.
 */
export const onComplaintCreated = onDocumentCreated("complaints/{complaintId}", async (event) => {
  const snapshot = event.data;
  if (!snapshot) return;

  const data = snapshot.data();
  const db = admin.firestore();
  const complaintId = event.params.complaintId;

  // التأكد من عدم تكرار المعالجة (Idempotency)
  if (data.referenceNumber && !data.referenceNumber.startsWith("TEMP-")) return;

  const currentYear = new Date().getFullYear();
  const counterRef = db.doc("settings/counters");

  try {
    // 1. توليد الرقم المرجعي وتحديث الحالة الأولية (Transaction)
    const refNumber = await db.runTransaction(async (transaction) => {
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

    // 2. توثيق حدث الإنشاء
    await snapshot.ref.collection("events").add({
      type: 'CREATE',
      actorId: 'wissal-cloud',
      actorName: 'نظام وصال السحابي',
      actorType: 'SYSTEM',
      descriptionAr: `تم تأسيس البلاغ بنجاح وتوليد الرقم: ${refNumber}`,
      descriptionEn: `Complaint established with Ref: ${refNumber}`,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    // 3. جلب قاعدة المعرفة والأسئلة الشائعة للذكاء الاصطناعي
    const knowledgeSnap = await db.doc("settings/knowledge").get();
    const faqsSnap = await db.collection("faqs").where("status", "==", "active").limit(10).get();
    
    let context = knowledgeSnap.exists ? knowledgeSnap.data()?.sourceText || "" : "";
    faqsSnap.forEach(doc => {
      const f = doc.data();
      context += `\n- س: ${f.question}\n  ج: ${f.answer}`;
    });

    // 4. استدعاء "وصال الذكي" للرد الآلي (خلفية سحابية)
    try {
      const prompt = `أنت "وصال الذكي"، المساعد الافتراضي الرسمي لـ "بنك بن دول الإسلامي".
      استخدم المعلومات التالية للرد على العميل بمهنية مصرفية:
      [المعلومات]: ${context}
      
      سؤال العميل: ${data.description}
      
      أجب باللغة العربية، بأسلوب مهذب ومختصر. لا تخرج عن نطاق البنك. ممنوع الرموز التعبيرية.`;

      const aiResponse = await ai.generate({
        prompt: prompt,
        config: { temperature: 0.1 }
      });

      if (aiResponse && aiResponse.text) {
        await snapshot.ref.collection("events").add({
          type: 'MESSAGE',
          actorId: 'wissal-ai',
          actorName: 'وصال الذكي',
          actorType: 'AI',
          descriptionAr: aiResponse.text,
          descriptionEn: aiResponse.text,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });
      }
    } catch (aiErr) {
      console.error("AI Generation Error in Cloud Function:", aiErr);
    }

    // 5. إرسال إشعار لقسم خدمة العملاء
    await db.collection("notifications").add({
      targetDepartment: data.assignedDepartment || 'customer_service',
      titleAr: `بلاغ جديد وارد: ${refNumber}`,
      titleEn: `New Complaint Received: ${refNumber}`,
      bodyAr: `تم استلام بلاغ جديد من العميل ${data.customerName}، جاري المعالجة الآلية.`,
      bodyEn: `New complaint from ${data.customerName}, auto-processing active.`,
      type: 'STATUS',
      complaintId: complaintId,
      isRead: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });

  } catch (error) {
    console.error("Critical Failure in onComplaintCreated:", error);
  }
});
