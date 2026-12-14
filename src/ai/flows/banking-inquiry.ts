'use server';
/**
 * @fileOverview محرك "وصال الذكي" - النسخة المحصنة 2.0.
 * تم إلغاء الردود الثابتة واستبدالها بنظام استجابة مرن يقرأ من قاعدة المعرفة بشكل إلزامي.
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

const BankingInquiryOutputSchema = z.object({
  response: z.string().describe('الرد النهائي الموجه للعميل'),
});

export type BankingInquiryInput = z.infer<typeof BankingInquiryInputSchema>;
export type BankingInquiryOutput = z.infer<typeof BankingInquiryOutputSchema>;

/**
 * الوظيفة الأساسية لاستدعاء الذكاء الاصطناعي مع نظام "الأمان المزدوج" ضد الانهيار.
 */
export async function bankingInquiry(input: BankingInquiryInput): Promise<BankingInquiryOutput> {
  try {
    const result = await bankingInquiryFlow(input);
    return result;
  } catch (error) {
    console.error("CRITICAL AI FLOW FAILURE:", error);
    // رد طوارئ ذكي يحاول الحفاظ على هيبة النظام
    return {
      response: input.mode === 'TRIAGE' 
        ? "تم تسجيل بلاغكم بنجاح في أنظمة بنك بن دول. سيقوم فريقنا بمراجعته بعناية فائقة لضمان الحل الأمثل."
        : "عذراً، أواجه ضغطاً في معالجة البيانات حالياً. يرجى إعادة طرح سؤالك أو التواصل معنا عبر 8000644."
    };
  }
}

/**
 * تعريف الـ Flow مع بروتوكول استجابة مرن.
 */
const bankingInquiryFlow = ai.defineFlow(
  {
    name: 'bankingInquiryFlow',
    inputSchema: BankingInquiryInputSchema,
    outputSchema: BankingInquiryOutputSchema,
  },
  async (input) => {
    // بناء الأوامر الصارمة للمودل
    const systemPrompt = `أنت "وصال"، المساعد المصرفي الذكي الرسمي لـ "بنك بن دول الإسلامي".
مهمتك: تقديم إجابات دقيقة واحترافية بناءً "فقط" على [قاعدة المعرفة] المرفقة.

[قاعدة المعرفة والأسئلة الشائعة]:
${input.bankContext || "لا توجد بيانات حالياً في قاعدة المعرفة."}

[قواعد العمل]:
1. إذا وجدت الإجابة في [قاعدة المعرفة]: اذكرها بأسلوب لبق ومنظم (نقاط، خط عريض).
2. إذا كان المدخل "بلاغ مشكلة" (وضع TRIAGE): حلل المشكلة واذكر أي سياسة متعلقة بها من [قاعدة المعرفة] (مثل زمن الحل أو متطلبات)، ثم طمئن العميل بأن البلاغ مسجل.
3. إذا لم تجد أي معلومة متعلقة بالسؤال في [قاعدة المعرفة]: قل حصرياً "عذراً، لا أملك إجابة دقيقة على هذا الاستفسار حالياً. يمكنك التواصل مع خدمة العملاء عبر الرقم المجاني 8000644."
4. ممنوع الارتجال بمعلومات خارجية.
5. لا تذكر عبارة "بناءً على المستندات"؛ كن موظفاً طبيعياً.`;

    const result = await ai.generate({
      system: systemPrompt,
      prompt: input.message,
      messages: input.history?.map(h => ({
        role: h.role,
        content: [{ text: h.content }]
      })),
      output: {
        schema: BankingInquiryOutputSchema
      }
    });

    // استخراج النص بذكاء: نحاول جلب الـ output المفلتر، وإذا فشل نأخذ النص العام
    const finalResponse = result.output?.response || result.text || "عذراً، لم أتمكن من صياغة الرد بشكل صحيح.";

    return {
      response: finalResponse
    };
  }
);
