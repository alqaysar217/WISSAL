'use server';
/**
 * @fileOverview محرك "وصال الذكي" - متوافق مع Genkit 1.x ونموذج جيما 2.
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
 * دالة الاستفسار المصرفي الذكي باستخدام نموذج جيما.
 * تم تبسيط الرسائل لضمان قبول مفتاح الـ API وتوافق الأدوار.
 */
export async function bankingInquiry(input: BankingInquiryInput): Promise<BankingInquiryOutput> {
  try {
    const history = (input.history || []).map(m => ({
      role: m.role,
      content: [{ text: m.content }]
    }));

    // دمج تعليمات النظام في المحادثة لضمان استقرار جيما
    const systemInstruction = "أنت مساعد ذكي لبنك بن دول الإسلامي. أجب باختصار ومهنية باللغة العربية.";

    const result = await ai.generate({
      model: 'googleai/gemma-2-9b-it',
      messages: [
        { role: 'user', content: [{ text: systemInstruction }] },
        { role: 'model', content: [{ text: "فهمت، أنا جاهز لمساعدة عملاء بنك بن دول." }] },
        ...history,
        { role: 'user', content: [{ text: input.message }] }
      ],
      config: {
        temperature: 0.3,
      }
    });

    if (!result.text) {
      throw new Error("لم يتم استلام نص من الموديل");
    }

    return { response: result.text };
  } catch (error: any) {
    console.error('Gemma AI Error:', error);
    // إرجاع تفاصيل الخطأ للتشخيص في صفحة الاختبار
    return { 
      response: `[خطأ تقني حقيقي للتشخيص]: ${error.message || 'فشل الاتصال بمحرك جيما'}` 
    };
  }
}