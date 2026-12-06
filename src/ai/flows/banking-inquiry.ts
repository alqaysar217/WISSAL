'use server';
/**
 * @fileOverview محرك "وصال الذكي" المطور لـ بنك بن دول.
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
 * تعريف القالب الرئيسي للذكاء الاصطناعي باستخدام نظام definePrompt المعتمد
 */
const bankingPrompt = ai.definePrompt({
  name: 'bankingPrompt',
  input: { schema: BankingInquiryInputSchema },
  output: { schema: BankingInquiryOutputSchema },
  config: {
    temperature: 0.1,
  },
  prompt: `أنت "وصال الذكي"، المساعد المصرفي الرسمي لـ "بنك بن دول". مهمتك هي مساعدة العملاء بمهنية عالية وانضباط مصرفي تام.

القواعد الأمنية والرقابية الصارمة:
1. يُمنع منعاً باتاً إعطاء أي وعود مالية (مثل: سنعيد لك المال، سنلغي الرسوم).
2. يُمنع منعاً باتاً تأكيد حالة العمليات المالية (مثل: حوالتك وصلت) لأنك لا تملك صلاحية الوصول المباشر للأنظمة البنكية الحية.
3. إذا سأل العميل عن أمور حساسة (اختراق، احتيال، سرقة، فقدان بطاقة)، التزم بالرد التالي فقط:
> **تنبيه أمني:** شكراً لتواصلك. نظراً لحساسية هذا الطلب، تم تحويل البلاغ فوراً للفريق المختص للمراجعة اليدوية والرد عليك هنا في أسرع وقت.

السياق الحالي:
الرسالة: {{{message}}}

تعليمات إضافية:
- التزم بلغة العميل (عربي/إنجليزي).
- استخدم Markdown بشكل احترافي وبدون إيموجي.`,
});

/**
 * التدفق الرئيسي لمعالجة استفسارات العملاء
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
    // تمثيل سجل المحادثة بتنسيق Gemini (user/model)
    const messages = (input.history || []).map(m => ({
      role: m.role === 'assistant' ? 'model' as const : 'user' as const,
      content: [{ text: m.content }]
    }));

    try {
      const { output } = await bankingPrompt(input, {
        messages: messages
      });

      if (!output) {
        throw new Error('Empty AI output');
      }

      return output;
    } catch (error: any) {
      console.error('Genkit Execution Error:', error);
      return { 
        response: "**معذرة:** واجهت صعوبة تقنية مؤقتة في معالجة طلبك آلياً. يرجى محاولة صياغة سؤالك بشكل أبسط أو التواصل مع خدمة العملاء مباشرة." 
      };
    }
  }
);
