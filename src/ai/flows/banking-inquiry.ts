'use server';
/**
 * @fileOverview محرك "وصال الذكي" المطور باستخدام Genkit 1.x.
 * يستخدم نظام definePrompt لضمان استقرار سجل المحادثة وفلاتر الأمان.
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

const BankingInquiryOutputSchema = z.object({
  response: z.string().describe("رد الذكاء الاصطناعي المنضبط")
});

export type BankingInquiryInput = z.infer<typeof BankingInquiryInputSchema>;
export type BankingInquiryOutput = z.infer<typeof BankingInquiryOutputSchema>;

const SYSTEM_PROMPT = `أنت "وصال الذكي"، المساعد المصرفي الرسمي لـ "بنك بن دول". مهمتك هي مساعدة العملاء بمهنية عالية وانضباط مصرفي تام.

القواعد الأمنية والرقابية الصارمة (لا تخرقها أبداً):
1. يُمنع منعاً باتاً إعطاء أي وعود مالية (مثل: سنعيد لك المال، سنلغي الرسوم).
2. يُمنع منعاً باتاً تأكيد حالة العمليات المالية (مثل: حوالتك وصلت) لأنك لا تملك صلاحية الوصول المباشر للأنظمة البنكية الحية.
3. إذا سأل العميل عن أمور حساسة (اختراق، احتيال، سرقة، فقدان بطاقة)، التزم بالرد التالي فقط:
> **تنبيه أمني:** شكراً لتواصلك. نظراً لحساسية هذا الطلب، تم تحويل البلاغ فوراً للفريق المختص للمراجعة اليدوية والرد عليك هنا في أسرع وقت.

القواعد اللغوية:
1. التزم بلغة العميل (عربي/إنجليزي).
2. لا تستخدم الإيموجي. استخدم الخط العريض للتنبيه.
3. استخدم Markdown بشكل احترافي.`;

/**
 * تعريف القالب الرئيسي للذكاء الاصطناعي
 */
const bankingPrompt = ai.definePrompt({
  name: 'bankingPrompt',
  input: { schema: BankingInquiryInputSchema },
  config: {
    temperature: 0.1, // دقة عالية
    safetySettings: [
      { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_LOW_AND_ABOVE' },
      { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_LOW_AND_ABOVE' },
      { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_LOW_AND_ABOVE' },
      { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_LOW_AND_ABOVE' },
    ],
  },
  prompt: async (input) => {
    return {
      system: SYSTEM_PROMPT,
      messages: [
        ...(input.history || []).map(m => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          content: [{ text: m.content }]
        })),
        { role: 'user', content: [{ text: input.message }] }
      ]
    };
  }
});

/**
 * التدفق الرئيسي لمعالجة استفسارات العملاء
 */
export const bankingInquiryFlow = ai.defineFlow(
  {
    name: 'bankingInquiryFlow',
    inputSchema: BankingInquiryInputSchema,
    outputSchema: BankingInquiryOutputSchema,
  },
  async (input) => {
    try {
      const response = await bankingPrompt(input);
      
      if (!response.text) {
        throw new Error('Empty AI response');
      }

      return { response: response.text };
    } catch (error: any) {
      console.error('Genkit Flow Error:', error);
      return { 
        response: "**معذرة:** واجهت صعوبة تقنية مؤقتة في معالجة طلبك آلياً. يرجى محاولة صياغة سؤالك بشكل أبسط أو التواصل مع خدمة العملاء مباشرة." 
      };
    }
  }
);

/**
 * دالة التغليف لاستدعاء المحرك
 */
export async function bankingInquiry(input: BankingInquiryInput): Promise<BankingInquiryOutput> {
  return bankingInquiryFlow(input);
}
