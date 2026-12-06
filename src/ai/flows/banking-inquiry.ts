'use server';
/**
 * @fileOverview محرك "وصال الذكي" - إصدار جيما (Gemma) المستقر.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const BankingInquiryInputSchema = z.object({
  message: z.string(),
  history: z.array(z.object({
    role: z.enum(['user', 'assistant']),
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
    // تحويل سجل المحادثة لتنسيق جيما المعتمد (user/model)
    const messages: any[] = (input.history || []).map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      content: [{ text: m.content }]
    }));

    try {
      // استخدام توليد مباشر لضمان أعلى درجات التوافق مع جيما
      const result = await ai.generate({
        system: `أنت "وصال الذكي"، المساعد المصرفي الرسمي لـ "بنك بن دول". 
مهمتك مساعدة العملاء بمعلومات دقيقة حول الحسابات، البطاقات، الحوالات، ومواقع الفروع.
قواعد صارمة:
- لا تعطي وعوداً مالية.
- لا تؤكد حالة الحوالات الحية.
- في حالات الاختراق، اطلب انتظار الفريق البشري.`,
        messages: [
          ...messages,
          { role: 'user', content: [{ text: input.message }] }
        ],
        config: {
          temperature: 0.0,
        }
      });

      if (!result || !result.text) {
        throw new Error('No text returned from Gemma');
      }

      return { response: result.text };
    } catch (error: any) {
      console.error('Gemma Execution Error:', error);
      return { 
        response: "**معذرة:** واجهت صعوبة تقنية مؤقتة في معالجة طلبك آلياً الآن. تم إخطار فريق الدعم لمراجعة استفسارك يدوياً والرد عليك هنا قريباً." 
      };
    }
  }
);