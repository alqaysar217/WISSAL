'use server';
/**
 * @fileOverview محرك "وصال الذكي" - النسخة الأكثر استقراراً لنموذج جيما 2.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const BankingInquiryInputSchema = z.object({
  message: z.string(),
  history: z.array(z.object({
    role: z.enum(['user', 'model']),
    content: z.string()
  })).optional()
});
export type BankingInquiryInput = z.infer<typeof BankingInquiryInputSchema>;

const BankingInquiryOutputSchema = z.object({
  response: z.string()
});
export type BankingInquiryOutput = z.infer<typeof BankingInquiryOutputSchema>;

/**
 * دالة الاستفسار المصرفي الذكي.
 * تستخدم نموذج جيما مع تنسيق رسائل مبسط جداً لضمان قبول مفتاح الـ API.
 */
export async function bankingInquiry(input: BankingInquiryInput): Promise<BankingInquiryOutput> {
  try {
    const history = (input.history || []).map(m => ({
      role: m.role,
      content: [{ text: m.content }]
    }));

    // دمج تعليمات النظام كرسالة تمهيدية لضمان استقرار Gemma
    const systemInstruction = "أنت مساعد ذكي لبنك بن دول الإسلامي. أجب باختصار ومهنية وباللغة العربية فقط.";

    const result = await ai.generate({
      model: 'googleai/gemma-2-9b-it',
      messages: [
        { role: 'user', content: [{ text: systemInstruction }] },
        { role: 'model', content: [{ text: "فهمت، أنا جاهز لمساعدة عملاء بنك بن دول." }] },
        ...history,
        { role: 'user', content: [{ text: input.message }] }
      ],
      config: {
        temperature: 0.4,
        topP: 0.9,
      }
    });

    if (!result || !result.text) {
      throw new Error("الموديل لم يرجع أي نص. يرجى التحقق من توفر الخدمة.");
    }

    return { response: result.text };
  } catch (error: any) {
    console.error('AI Processing Error:', error);
    // إرجاع رسالة خطأ تفصيلية لصفحة الاختبار
    return { 
      response: `[خطأ تقني حقيقي للتشخيص]: ${error.message || 'فشل الاتصال بمحرك جيما'}` 
    };
  }
}