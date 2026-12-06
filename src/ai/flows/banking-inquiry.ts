'use server';
/**
 * @fileOverview محرك "وصال الذكي" - متوافق مع Genkit 1.x ونموذج جيما.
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
 * دالة الاستفسار المصرفي الذكي باستخدام نموذج جيما المستقر.
 */
export async function bankingInquiry(input: BankingInquiryInput): Promise<BankingInquiryOutput> {
  const messages: any[] = (input.history || []).map(m => ({
    role: m.role,
    content: [{ text: m.content }]
  }));

  try {
    const result = await ai.generate({
      model: 'googleai/gemma-2-9b-it',
      system: 'أنت مساعد ذكي لبنك بن دول الإسلامي في اليمن. أجب على استفسارات العملاء بمهنية واختصار وباللغة العربية الفصحى أو اللهجة الحضرمية المهذبة حسب السياق.',
      messages: [
        ...messages,
        { role: 'user', content: [{ text: input.message }] }
      ],
      config: {
        temperature: 0.1, // لضمان دقة الإجابات المصرفية
      }
    });

    if (!result.text) {
      throw new Error("الموديل لم يعيد أي نص.");
    }

    return { response: result.text };
  } catch (error: any) {
    console.error('Genkit Error:', error);
    // إرجاع تفاصيل الخطأ للواجهة لتسهيل عملية التصحيح في صفحة الاختبار
    return { 
      response: `[خطأ تقني حقيقي للتشخيص]: ${error.message || 'فشل الاتصال بمحرك الذكاء الاصطناعي'}` 
    };
  }
}
