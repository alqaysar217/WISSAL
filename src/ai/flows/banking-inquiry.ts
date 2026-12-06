'use server';
/**
 * @fileOverview محرك "وصال الذكي" - نسخة تشخيصية لنموذج جيما.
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

export async function bankingInquiry(input: BankingInquiryInput): Promise<BankingInquiryOutput> {
  return bankingInquiryFlow(input);
}

const bankingInquiryFlow = ai.defineFlow(
  {
    name: 'bankingInquiryFlow',
    inputSchema: BankingInquiryInputSchema,
    outputSchema: BankingInquiryOutputSchema,
  },
  async (input) => {
    // تنسيق الرسائل لنموذج جيما (Gemma)
    const messages: any[] = (input.history || []).map(m => ({
      role: m.role,
      content: [{ text: m.content }]
    }));

    try {
      // استخدام توليد مباشر بدون 'system' instructions إذا كان الموديل يتحسس منها
      const result = await ai.generate({
        model: 'googleai/gemma-2-9b-it',
        messages: [
          { role: 'user', content: [{ text: 'أنت مساعد بنك بن دول الإسلامي. أجب باختصار.' }] },
          { role: 'model', content: [{ text: 'مفهوم، أنا في الخدمة.' }] },
          ...messages,
          { role: 'user', content: [{ text: input.message }] }
        ],
        config: {
          temperature: 0.0, // دقة مطلقة
        }
      });

      if (!result.text) {
        throw new Error("الموديل أعاد استجابة فارغة (Empty Response)");
      }

      return { response: result.text };
    } catch (error: any) {
      console.error('Gemma Detailed Error:', error);
      // إعادة الخطأ الحقيقي للواجهة للتشخيص
      return { 
        response: `[خطأ تقني حقيقي للتشخيص]: ${error.message || 'خطأ غير معروف في Genkit'}` 
      };
    }
  }
);
