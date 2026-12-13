'use server';
/**
 * @fileOverview محرك "وصال الذكي" المطور - نسخة Genkit المستقرة.
 * يتميز هذا المحرك باستخدام Genkit Flows لضمان استقرار الاتصال مع LLM ومنع أخطاء الخادم.
 *
 * - bankingInquiry - الوظيفة الرئيسية لمعالجة الاستفسارات وفرز البلاغات.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// تعريف مخططات المدخلات والمخرجات لضمان دقة البيانات
const BankingInquiryInputSchema = z.object({
  message: z.string().describe('رسالة العميل أو وصف البلاغ'),
  mode: z.enum(['INQUIRY', 'TRIAGE']).optional().default('INQUIRY').describe('وضع العمل: استشارة عامة أو فرز بلاغات'),
  bankContext: z.string().optional().describe('قاعدة المعرفة والسياسات المرفقة'),
});

const BankingInquiryOutputSchema = z.object({
  response: z.string().describe('الرد النهائي الموجه للعميل'),
});

export type BankingInquiryInput = z.infer<typeof BankingInquiryInputSchema>;
export type BankingInquiryOutput = z.infer<typeof BankingInquiryOutputSchema>;

/**
 * محرك "وصال" الذكي - المساعد المصرفي لخدمة العملاء.
 */
export async function bankingInquiry(input: BankingInquiryInput): Promise<BankingInquiryOutput> {
  try {
    return await bankingInquiryFlow(input);
  } catch (error) {
    console.error("Wissal AI Engine Error:", error);
    // رد بديل لبق في حال فشل الاتصال بالنموذج لضمان تجربة مستخدم سلسة
    return {
      response: input.mode === 'TRIAGE' 
        ? "شكراً لتواصلكم مع خدمة العملاء في بنك بن دول الإسلامي. لقد تم استلام بلاغكم بنجاح، ويقوم فريقنا الآن بمراجعته بعناية لضمان حقوقكم، وسيتم الرد عليكم هنا في أقرب وقت."
        : "عذراً، واجهت مشكلة تقنية بسيطة في معالجة طلبك حالياً. يرجى المحاولة مرة أخرى أو التواصل معنا عبر الرقم المجاني 8000644 لخدمتك بشكل أفضل."
    };
  }
}

// تعريف البرومبت المصرفي الصارم باستخدام Handlebars
const inquiryPrompt = ai.definePrompt({
  name: 'bankingInquiryPrompt',
  input: { schema: BankingInquiryInputSchema },
  output: { schema: BankingInquiryOutputSchema },
  prompt: `أنت "وصال"، المساعد المصرفي الذكي لـ "بنك بن دول الإسلامي".
مهمتك هي الرد على العملاء بناءً على المعلومات المرفقة فقط بأسلوب لبق واحترافي.

[قاعدة المعرفة والسياق]:
{{{bankContext}}}

[وضع العمل الحالي]: {{{mode}}}

[التعليمات الصارمة]:
1. إذا كان الوضع INQUIRY: أجب على أسئلة العميل بدقة واحترافية. لا تذكر أبداً "بناءً على المستندات"؛ تظاهر بأنك موظف بنك خبير.
2. إذا كان الوضع TRIAGE: هذا بلاغ جديد. قم بتحليل المشكلة وتقديم رد أولي يطمئن العميل بأن حقه محفوظ وأن الفريق البشري سيتابع الملف.
3. إذا لم تجد إجابة في السياق المرفق أو كان السؤال يتطلب تدخل موظف، استخدم حصرياً هذا الرد: "عذراً، لا يمكنني الإجابة على هذا الاستفسار حالياً. يمكنك التواصل مع زملائي في خدمة العملاء عبر الرقم المجاني 8000644 أو زيارة أقرب فرع لخدمتك بشكل أفضل."
4. ممنوع الارتجال أو اختراع معلومات خارج السياق.
5. استخدم اللغة العربية الفصحى الرصينة واللباقة الإنسانية.

رسالة العميل: {{{message}}}`,
});

// تعريف الـ Flow الرسمي لضمان Serialization آمن ومنع أخطاء "Unexpected response"
const bankingInquiryFlow = ai.defineFlow(
  {
    name: 'bankingInquiryFlow',
    inputSchema: BankingInquiryInputSchema,
    outputSchema: BankingInquiryOutputSchema,
  },
  async (input) => {
    const { output } = await inquiryPrompt(input);
    if (!output) throw new Error('AI Model failed to generate a response');
    return output;
  }
);
