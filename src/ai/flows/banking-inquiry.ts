'use server';
/**
 * @fileOverview محرك "وصال الذكي" - نسخة Gemma2 المستقرة.
 * تم تبسيط المخرجات لضمان العمل مع نموذج gemma2 ومنع أخطاء الرد الثابت.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const BankingInquiryInputSchema = z.object({
  message: z.string().describe('رسالة العميل أو وصف البلاغ'),
  mode: z.enum(['INQUIRY', 'TRIAGE']).optional().default('INQUIRY'),
  bankContext: z.string().optional().describe('قاعدة المعرفة والسياسات والأسئلة الشائعة المتاحة'),
  history: z.array(z.object({
    role: z.enum(['user', 'model']),
    content: z.string()
  })).optional(),
});

export type BankingInquiryInput = z.infer<typeof BankingInquiryInputSchema>;

/**
 * الوظيفة الأساسية لاستدعاء الذكاء الاصطناعي.
 */
export async function bankingInquiry(input: BankingInquiryInput): Promise<{ response: string }> {
  try {
    const result = await bankingInquiryFlow(input);
    return { response: result };
  } catch (error) {
    console.error("CRITICAL AI FAILURE (Gemma):", error);
    // ردود الطوارئ تظهر فقط في حال فشل الاتصال تماماً
    return {
      response: input.mode === 'TRIAGE' 
        ? "شكراً لتواصلكم. لقد تم تسجيل بلاغكم بنجاح وسيقوم فريقنا بمراجعته."
        : "عذراً، أواجه صعوبة حالياً في معالجة استفسارك. يرجى المحاولة لاحقاً أو التواصل مع 8000644."
    };
  }
}

const bankingInquiryFlow = ai.defineFlow(
  {
    name: 'bankingInquiryFlow',
    inputSchema: BankingInquiryInputSchema,
    outputSchema: z.string(),
  },
  async (input) => {
    const systemPrompt = `أنت "وصال"، المساعد المصرفي لـ "بنك بن دول الإسلامي".
مهمتك الوحيدة: الإجابة بدقة من خلال [قاعدة المعرفة] المرفقة فقط.

[قاعدة المعرفة والأسئلة الشائعة المتاحة حالياً]:
${input.bankContext || "لا توجد بيانات حالياً."}

[قواعد العمل الصارمة]:
1. ابحث عن الإجابة في النص أعلاه. إذا وجدتها، قدمها بأسلوب لبق ومباشر.
2. إذا لم تجد الإجابة في النص، قل حصرياً: "عذراً، لا أملك إجابة دقيقة على هذا الاستفسار حالياً بناءً على السياسات المتوفرة. يمكنك التواصل مع خدمة العملاء عبر الرقم المجاني 8000644."
3. في حال كان المدخل "بلاغ عن مشكلة" (وضع TRIAGE): حلل المشكلة واذكر أي معلومة مفيدة من القاعدة، ثم طمئن العميل.
4. ممنوع الارتجال بمعلومات من خارج النص المرفق.
5. كن طبيعياً ولا تذكر عبارات مثل "بناءً على المستندات المرفقة".`;

    const response = await ai.generate({
      system: systemPrompt,
      messages: [
        ...(input.history?.map(h => ({
          role: h.role,
          content: [{ text: h.content }]
        })) || []),
        { role: 'user', content: [{ text: input.message }] }
      ],
    });

    return response.text || "عذراً، لم أتمكن من صياغة الرد.";
  }
);
