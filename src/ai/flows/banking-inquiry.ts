'use server';
/**
 * @fileOverview محرك "وصال الذكي" المطور - نسخة Genkit 1.x المستقرة.
 * تم تحديث المحرك لاستخدام Flows الرسمية لمنع أخطاء Serialization وخطأ "Unexpected response".
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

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
 * الوظيفة الخارجية المستقرة لاستدعاء الذكاء الاصطناعي
 */
export async function bankingInquiry(input: BankingInquiryInput): Promise<BankingInquiryOutput> {
  try {
    return await bankingInquiryFlow(input);
  } catch (error) {
    console.error("Wissal AI Engine Critical Error:", error);
    // رد بديل لبق في حال فشل الاتصال لضمان عدم توقف واجهة العميل
    return {
      response: input.mode === 'TRIAGE' 
        ? "شكراً لتواصلكم مع بنك بن دول الإسلامي. لقد تم استلام بلاغكم بنجاح، ويقوم فريقنا المتخصص الآن بمراجعته بعناية لضمان حقوقكم، وسيتم الرد عليكم هنا في أقرب وقت."
        : "عذراً، أواجه صعوبة مؤقتة في معالجة طلبك حالياً. يمكنك التواصل معنا عبر الرقم المجاني 8000644 أو زيارة أقرب فرع لخدمتك بشكل أفضل."
    };
  }
}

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
1. إذا كان الوضع INQUIRY: أجب بدقة واحترافية. لا تذكر "بناءً على المستندات"؛ تظاهر بأنك موظف بنك خبير.
2. إذا كان الوضع TRIAGE: هذا بلاغ جديد. قدم رد أولي يطمئن العميل بأن حقه محفوظ وأن الفريق البشري سيتابع الملف.
3. إذا لم تجد إجابة في السياق، استخدم حصرياً: "عذراً، لا يمكنني الإجابة على هذا الاستفسار حالياً. يمكنك التواصل مع خدمة العملاء عبر الرقم المجاني 8000644."
4. ممنوع الارتجال خارج السياق المرفق.

رسالة العميل: {{{message}}}`,
});

/**
 * تعريف الـ Flow الرسمي لضمان Serialization آمن ومنع أخطاء Next.js
 */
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
