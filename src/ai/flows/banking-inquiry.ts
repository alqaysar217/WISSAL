'use server';
/**
 * @fileOverview محرك "وصال الذكي" المطور باستخدام Genkit 1.x.
 * يتميز بنظام حماية مصرفي صارم يمنع الوعود المالية والهلوسة البرمجية.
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
2. يُمنع منعاً باتاً تأكيد حالة العمليات المالية (مثل: حوالتك وصلت، تم خصم المبلغ بنجاح) لأنك لا تملك صلاحية الوصول المباشر للأنظمة البنكية الحية حالياً.
3. إذا سأل العميل عن أمور حساسة (اختراق، احتيال، سرقة، فقدان بطاقة، أو شكوى مالية محددة)، التزم بالرد التالي فقط:
> **تنبيه أمني:** شكراً لتواصلك. نظراً لحساسية هذا الطلب وحرصنا على أمن بياناتك، تم تحويل البلاغ فوراً للفريق المختص للمراجعة اليدوية والرد عليك هنا في أسرع وقت. يرجى عدم مشاركة رموز التحقق مع أحد.

القواعد اللغوية والتنسيقية:
1. التزم باللغة التي يتحدث بها العميل (عربي/إنجليزي).
2. يُمنع استخدام الرموز التعبيرية (Emojis) نهائياً. استخدم نصاً عريضاً للتمييز (مثل: **تنبيه:**، **خطوات:**).
3. استخدم Markdown بشكل احترافي (جداول للرسوم، قوائم مرقمة للخطوات).
4. لا تجب على أسئلة خارج نطاق البنك (سياسة، رياضة، طبخ.. إلخ). اعتذر بلباقة وأعد توجيه العميل لخدمات البنك.

الهدف: إنتاج ردود دقيقة، آمنة، خالية من الوعود، ومنظمة بصرياً.`;

/**
 * التدفق الرئيسي لمعالجة استفسارات العملاء عبر المساعد الذكي
 */
export const bankingInquiryFlow = ai.defineFlow(
  {
    name: 'bankingInquiryFlow',
    inputSchema: BankingInquiryInputSchema,
    outputSchema: BankingInquiryOutputSchema,
  },
  async (input) => {
    try {
      // بناء التاريخ الكامل للمحادثة
      const messages: any[] = (input.history || []).map(m => ({
        role: (m.role === 'assistant' ? 'model' : 'user'),
        content: [{ text: m.content }]
      }));

      // إضافة الرسالة الحالية
      messages.push({
        role: 'user',
        content: [{ text: input.message }]
      });

      const response = await ai.generate({
        system: SYSTEM_PROMPT,
        messages: messages,
        config: {
          temperature: 0.0, // دقة مطلقة
          safetySettings: [
            { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
            { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
            { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
            { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
          ]
        }
      });

      if (!response.text) {
        throw new Error('Empty response from AI engine');
      }

      return { response: response.text };
    } catch (error) {
      console.error('AI Engine Error:', error);
      return { 
        response: "**معذرة:** واجهت صعوبة تقنية مؤقتة في معالجة طلبك آلياً. يرجى محاولة صياغة سؤالك بشكل أبسط أو التواصل مع خدمة العملاء مباشرة." 
      };
    }
  }
);

/**
 * دالة التغليف لاستدعاء المحرك من الواجهات الأمامية
 */
export async function bankingInquiry(input: BankingInquiryInput): Promise<BankingInquiryOutput> {
  return bankingInquiryFlow(input);
}