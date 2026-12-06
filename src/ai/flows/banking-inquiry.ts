'use server';
/**
 * @fileOverview محرك "وصال الذكي" - متوافق تماماً مع Gemma و Genkit 1.x.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const BankingInquiryInputSchema = z.object({
  message: z.string(),
  history: z.array(z.object({
    role: z.enum(['user', 'assistant', 'model']), // قبول assistant للتحويل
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
    // تحويل سجل المحادثة لتنسيق Gemma المعتمد (user/model)
    // CRITICAL: Gemma only accepts 'user' and 'model'
    const messages: any[] = (input.history || []).map(m => ({
      role: m.role === 'assistant' ? 'model' : m.role,
      content: [{ text: m.content }]
    }));

    try {
      const result = await ai.generate({
        model: 'googleai/gemma-2-9b-it',
        system: `أنت "وصال الذكي"، المساعد المصرفي الرسمي لـ "بنك بن دول". 
مهمتك مساعدة العملاء بمعلومات دقيقة حول الحسابات، البطاقات، الحوالات، ومواقع الفروع.
قواعد صارمة:
- لا تعطي وعوداً مالية.
- لا تؤكد حالة الحوالات الحية.
- في حالات الاختراق، اطلب انتظار الفريق البشري.
- الإجابة يجب أن تكون باللغة العربية بلهجة مهذبة ومختصرة.`,
        messages: [
          ...messages,
          { role: 'user', content: [{ text: input.message }] }
        ],
        config: {
          temperature: 0.1,
        }
      });

      return { response: result.text || "لم أتمكن من استيعاب طلبك حالياً." };
    } catch (error: any) {
      console.error('Gemma Execution Error:', error);
      return { 
        response: "**معذرة:** واجهت صعوبة تقنية مؤقتة في معالجة طلبك آلياً. تم إخطار فريق الدعم لمراجعة استفسارك يدوياً." 
      };
    }
  }
);
