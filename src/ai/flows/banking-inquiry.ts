'use server';
/**
 * @fileOverview محرك "وصال الذكي" المطور - نسخة Gemini 1.5 المستقرة.
 * تم تحديث المنطق ليقوم بالبحث الإلزامي في قاعدة المعرفة المرفقة والأسئلة الشائعة.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const BankingInquiryInputSchema = z.object({
  message: z.string().describe('رسالة العميل أو وصف البلاغ'),
  mode: z.enum(['INQUIRY', 'TRIAGE']).optional().default('INQUIRY').describe('وضع العمل: استشارة عامة أو فرز بلاغات'),
  bankContext: z.string().optional().describe('قاعدة المعرفة والسياسات المرفقة'),
  history: z.array(z.object({
    role: z.enum(['user', 'model']),
    content: z.string()
  })).optional().describe('سجل المحادثة السابق'),
});

const BankingInquiryOutputSchema = z.object({
  response: z.string().describe('الرد النهائي الموجه للعميل'),
});

export type BankingInquiryInput = z.infer<typeof BankingInquiryInputSchema>;
export type BankingInquiryOutput = z.infer<typeof BankingInquiryOutputSchema>;

/**
 * الوظيفة الخارجية لاستدعاء الذكاء الاصطناعي مع معالجة الأخطاء
 */
export async function bankingInquiry(input: BankingInquiryInput): Promise<BankingInquiryOutput> {
  try {
    return await bankingInquiryFlow(input);
  } catch (error) {
    console.error("Wissal AI Engine Critical Error:", error);
    return {
      response: input.mode === 'TRIAGE' 
        ? "شكراً لتواصلكم مع بنك بن دول الإسلامي. لقد تم استلام بلاغكم بنجاح، ويقوم فريقنا المتخصص الآن بمراجعته بعناية لضمان حقوقكم."
        : "عذراً، أواجه صعوبة مؤقتة في معالجة طلبك حالياً. يمكنك التواصل معنا عبر الرقم المجاني 8000644 لخدمتك بشكل أفضل."
    };
  }
}

const inquiryPrompt = ai.definePrompt({
  name: 'bankingInquiryPrompt',
  input: { schema: BankingInquiryInputSchema },
  output: { schema: BankingInquiryOutputSchema },
  prompt: `أنت "وصال"، المساعد المصرفي الذكي الرسمي لـ "بنك بن دول الإسلامي".
مهمتك هي تقديم إجابات دقيقة واحترافية للعملاء بالاعتماد حصرياً على المعلومات الواردة في [قاعدة المعرفة] الملحقة.

[قاعدة المعرفة والأسئلة الشائعة]:
{{{bankContext}}}

[وضع العمل الحالي]: {{{mode}}}

[التعليمات الصارمة والمقدسة]:
1. البحث الإلزامي: قبل الرد، ابحث في [قاعدة المعرفة] عن أي معلومة تتعلق بسؤال العميل.
2. إذا كان الوضع INQUIRY (استفسار):
   - أجب بدقة من السياق.
   - لا تذكر أبداً "بناءً على المستندات"؛ تظاهر بأنك موظف بنك خبير ولبق.
   - استخدم التنسيق الجميل (نقاط، خط عريض) لتسهيل القراءة.
3. إذا كان الوضع TRIAGE (بلاغ جديد):
   - هذا بلاغ رسمي. حلل الوصف، وإذا وجد في [قاعدة المعرفة] معلومة توضح سياسة البنك بخصوص هذا النوع من المشاكل (مثلاً مدة الحل أو إجراءات وقائية)، اذكرها للعميل فوراً كـ "رد أولي مفيد".
   - اختم دائماً بطمأنة العميل بأن بلاغه مسجل وسيتابعه الموظف البشري المختص.
4. إذا لم تجد إجابة في السياق المرفق:
   - استخدم حصرياً هذه الصيغة: "عذراً، لا يمكنني الإجابة على هذا الاستفسار حالياً. يمكنك التواصل مع خدمة العملاء عبر الرقم المجاني 8000644."
5. ممنوع تماماً الارتجال بمعلومات خارجية أو ذكر أسماء بنوك أخرى.

رسالة العميل: {{{message}}}`,
});

/**
 * تعريف الـ Flow الرسمي لضمان استقرار العمليات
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
    return {
      response: output.response
    };
  }
);
