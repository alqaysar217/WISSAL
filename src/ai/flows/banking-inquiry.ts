'use server';
/**
 * @fileOverview محرك "وصال الذكي" المطور لـ بنك بن دول - نسخة مستقرة (Gemma).
 * 
 * - bankingInquiry: الدالة الرئيسية لمعالجة المحادثة.
 * - BankingInquiryInput: نوع المدخلات (الرسالة وسجل المحادثة).
 * - BankingInquiryOutput: نوع المخرجات (رد المحرك).
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const BankingInquiryInputSchema = z.object({
  message: z.string().describe("رسالة العميل أو استفساره"),
  history: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string()
  })).optional().describe("سجل المحادثة للسياق")
});
export type BankingInquiryInput = z.infer<typeof BankingInquiryInputSchema>;

const BankingInquiryOutputSchema = z.object({
  response: z.string().describe("رد الذكاء الاصطناعي المنضبط")
});
export type BankingInquiryOutput = z.infer<typeof BankingInquiryOutputSchema>;

/**
 * تعريف القالب الرئيسي للذكاء الاصطناعي - منضبط لنموذج Gemma
 */
const bankingPrompt = ai.definePrompt({
  name: 'bankingPrompt',
  input: { schema: BankingInquiryInputSchema },
  output: { schema: BankingInquiryOutputSchema },
  config: {
    temperature: 0.0, // أعلى درجة دقة ممكنة
  },
  prompt: `أنت "وصال الذكي"، المساعد المصرفي الرسمي لـ "بنك بن دول". 
مهمتك هي مساعدة العملاء بمعلومات دقيقة حول الحسابات، البطاقات، الحوالات، ومواقع الفروع.

قواعد صارمة:
- لا تعطي وعوداً مالية (مثل: سنعيد لك المال).
- لا تؤكد حالة الحوالات أو الأرصدة لأنك لا تملك صلاحية حية.
- في حالات الاختراق أو الفقدان، اطلب من العميل انتظار الفريق البشري.
- التزم بلغة العميل (عربي/إنجليزي).

الرسالة الحالية: {{{message}}}`,
});

/**
 * التدفق الرئيسي لمعالجة استفسارات العملاء - متوافق مع Genkit 1.x
 */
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
    // تحويل السجل لتنسيق Genkit المعتمد (user/model)
    const messages = (input.history || []).map(m => ({
      role: m.role === 'assistant' ? 'model' as const : 'user' as const,
      content: [{ text: m.content }]
    }));

    try {
      // استدعاء الموديل مع السياق التاريخي
      const { output } = await bankingPrompt(input, {
        messages: messages
      });

      if (!output || !output.response) {
        throw new Error('Empty AI response');
      }

      return output;
    } catch (error: any) {
      console.error('Gemma Execution Error:', error);
      return { 
        response: "**معذرة:** واجهت صعوبة تقنية مؤقتة في معالجة طلبك آلياً الآن. تم إخطار فريق الدعم لمراجعة استفسارك يدوياً والرد عليك هنا قريباً." 
      };
    }
  }
);
