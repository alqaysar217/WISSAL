
import { onDocumentCreated } from "firebase-functions/v2/firestore";
import * as admin from "firebase-admin";
import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

admin.initializeApp();

/**
 * دالة سحابية متطورة ومعالجة موحدة للبلاغات الجديدة.
 * تضمن توليد الرقم المرجعي الرسمي أولاً، ثم إضافة رد الذكاء الاصطناعي كحدث (Event).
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

  let officialRefNumber = "";

  try {
    // 1. توليد الرقم المرجعي الرسمي فوراً (أهم خطوة لاستقرار الواجهة)
    officialRefNumber = await db.runTransaction(async (transaction) => {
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

    console.log(`Generated official Ref: ${officialRefNumber} for doc ${complaintId}`);

    // 2. توثيق إنشاء البلاغ في التايم لاين
    await snapshot.ref.collection("events").add({
      type: 'CREATE',
      actorId: 'wissal-cloud',
      actorName: 'نظام وصال السحابي',
      actorType: 'SYSTEM',
      descriptionAr: `تم تسجيل البلاغ بنجاح وتوليد الرقم المرجعي: ${officialRefNumber}`,
      descriptionEn: `Complaint registered with official Ref: ${officialRefNumber}`,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    // 3. محرك الذكاء الاصطناعي (معالجة مستقلة ومحمية)
    try {
      const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENAI_API_KEY || process.env.GOOGLE_API_KEY || "";
      
      if (apiKey) {
        const ai = genkit({
          plugins: [googleAI({ apiKey })],
          model: 'googleai/gemini-1.5-flash',
        });

        // جلب سياق البنك لضمان دقة الرد
        const knowledgeSnap = await db.doc("settings/knowledge").get();
        const context = knowledgeSnap.exists ? knowledgeSnap.data()?.sourceText || "" : "سياسة بنك بن دول: تقديم خدمات إسلامية متميزة.";

        const prompt = `أنت "وصال الذكي"، المساعد الافتراضي الرسمي لـ "بنك بن دول الإسلامي". 
        بناءً على المعلومات التالية عن البنك، أجب باختصار ومهنية عالية على العميل بخصوص بلاغه.
        
        [سياق البنك]: ${context}
        [بلاغ العميل]: ${data.description}`;

        const aiResponse = await ai.generate({ 
          prompt, 
          config: { temperature: 0.1 } 
        });

        const responseText = aiResponse?.text || aiResponse?.output?.text;

        if (responseText) {
          // إضافة الرد كحدث "MESSAGE" من طرف AI في التايم لاين
          await snapshot.ref.collection("events").add({
            type: 'MESSAGE',
            actorId: 'wissal-ai',
            actorName: 'وصال الذكي',
            actorType: 'AI',
            descriptionAr: responseText,
            descriptionEn: responseText,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
          });

          // إرسال إشعار فوري للعميل باكتمال رد المساعد الذكي
          await db.collection("notifications").add({
            userId: data.customerId,
            titleAr: `رد جديد من وصال الذكي: ${officialRefNumber}`,
            titleEn: `New AI Response: ${officialRefNumber}`,
            bodyAr: `قام المساعد الذكي بالرد على بلاغك رقم ${officialRefNumber} الآن، يمكنك المراجعة.`,
            bodyEn: `Smart assistant replied to your ticket ${officialRefNumber}.`,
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

    // 4. إشعار الأقسام المختصة (خدمة العملاء)
    await db.collection("notifications").add({
      targetDepartment: data.assignedDepartment || 'customer_service',
      titleAr: `بلاغ جديد وارد: ${officialRefNumber}`,
      titleEn: `New Ticket: ${officialRefNumber}`,
      bodyAr: `تم استلام بلاغ جديد من العميل ${data.customerName} بانتظار المراجعة.`,
      bodyEn: `New ticket from ${data.customerName} pending review.`,
      type: 'STATUS',
      complaintId: complaintId,
      isRead: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });

  } catch (error) {
    console.error("Critical Failure in onComplaintCreated:", error);
  }
});
