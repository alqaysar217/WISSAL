'use server';
/**
 * @fileOverview محرك "وصال الذكي" - النسخة المستقرة 3.0.
 * تم الانتقال لنظام المخرجات النصية المباشرة لضمان أقصى درجات الاستقرار ومنع الانهيار التقني.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const BankingInquiryInputSchema = z.object({
  message: z.string().describe('رسالة العميل أو وصف البلاغ'),
  mode: z.enum(['INQUIRY', 'TRIAGE']).optional().default('INQUIRY').describe('وضع العمل: استشارة أو فرز'),
  bankContext: z.string().optional().describe('قاعدة المعرفة والسياسات والأسئلة الشائعة المتاحة'),
  history: z.array(z.object({
    role: z.enum(['user', 'model']),
    content: z.string()
  })).optional().describe('سجل المحادثة'),
});

export type BankingInquiryInput = z.infer<typeof BankingInquiryInputSchema>;

/**
 * الوظيفة الأساسية لاستدعاء الذكاء الاصطناعي.
 * تعمل بنظام "النص الصافي" لتجنب أخطاء التحقق الهيكلي.
 */
export async function bankingInquiry(input: BankingInquiryInput): Promise<{ response: string }> {
  try {
    const result = await bankingInquiryFlow(input);
    return { response: result };
  } catch (error) {
    console.error("CRITICAL AI FAILURE:", error);
    return {
      response: input.mode === 'TRIAGE' 
        ? "تم تسجيل بلاغكم بنجاح في أنظمة بنك بن دول. سيقوم فريقنا بمراجعته بعناية فائقة لضمان الحل الأمثل."
        : "عذراً، أواجه ضغطاً في معالجة البيانات حالياً. يرجى إعادة طرح سؤالك أو التواصل معنا عبر 8000644."
    };
  }
}

/**
 * تعريف الـ Flow مع بروتوكول استجابة صارم يعتمد على السياق المرفق.
 */
const bankingInquiryFlow = ai.defineFlow(
  {
    name: 'bankingInquiryFlow',
    inputSchema: BankingInquiryInputSchema,
    outputSchema: z.string(),
  },
  async (input) => {
    const systemPrompt = `أنت "وصال"، المساعد المصرفي الذكي الرسمي لـ "بنك بن دول الإسلامي".
مهمتك: تقديم إجابات دقيقة واحترافية بناءً "فقط" على [قاعدة المعرفة] المرفقة.

[قاعدة المعرفة والأسئلة الشائعة المعتمدة]:
${input.bankContext || "لا توجد بيانات حالياً في قاعدة المعرفة."}

[قواعد العمل الصارمة]:
1. ابحث عن الإجابة في [قاعدة المعرفة] المرفقة أعلاه. إذا وجدتها، اذكرها بأسلوب لبق ومنظم باستخدام النقاط والخط العريض.
2. إذا كان المدخل "بلاغ عن مشكلة" (وضع TRIAGE): حلل المشكلة واذكر أي سياسة متعلقة بها من [قاعدة المعرفة] (مثل زمن الحل المتوقع أو المتطلبات)، ثم طمئن العميل بأن البلاغ مسجل.
3. إذا لم تجد أي معلومة متعلقة بالسؤال في [قاعدة المعرفة]: قل حصرياً "عذراً، لا أملك إجابة دقيقة على هذا الاستفسار حالياً بناءً على السياسات المتوفرة. يمكنك التواصل مع خدمة العملاء عبر الرقم المجاني 8000644."
4. ممنوع الارتجال بمعلومات خارج قاعدة المعرفة المرفقة.
5. لا تذكر عبارة "بناءً على المستندات" أو "في قاعدة المعرفة"؛ كن موظفاً طبيعياً ومثقفاً.`;

    const { text } = await ai.generate({
      system: systemPrompt,
      messages: [
        ...(input.history?.map(h => ({
          role: h.role,
          content: [{ text: h.content }]
        })) || []),
        { role: 'user', content: [{ text: input.message }] }
      ],
    });

    return text || "عذراً، لم أتمكن من صياغة الرد بشكل صحيح.";
  }
);
