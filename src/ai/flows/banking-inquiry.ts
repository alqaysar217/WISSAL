'use server';
/**
 * @fileOverview محرك "وصال الذكي" المطور لنموذج Gemma 2.
 * تم تبسيط المخرجات لضمان استقرار الردود من قاعدة المعرفة.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const BankingInquiryInputSchema = z.object({
  message: z.string().describe('رسالة العميل'),
  mode: z.enum(['INQUIRY', 'TRIAGE']).optional().default('INQUIRY'),
  bankContext: z.string().optional().describe('السياسات والأسئلة الشائعة'),
  history: z.array(z.object({
    role: z.enum(['user', 'model']),
    content: z.string()
  })).optional(),
});

export type BankingInquiryInput = z.infer<typeof BankingInquiryInputSchema>;

/**
 * الوظيفة الأساسية لاستدعاء الذكاء الاصطناعي مع معالجة الأخطاء.
 */
export async function bankingInquiry(input: BankingInquiryInput): Promise<{ response: string }> {
  try {
    const result = await bankingInquiryFlow(input);
    return { response: result };
  } catch (error) {
    console.error("CRITICAL AI FAILURE (Gemma):", error);
    // ردود الطوارئ في حال فشل الاتصال التقني
    return {
      response: input.mode === 'TRIAGE' 
        ? "شكراً لتواصلكم مع بنك بن دول الإسلامي. لقد تم استلام بلاغكم بنجاح وسيقوم فريقنا بمراجعته."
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
مهمتك الوحيدة: الإجابة بدقة من خلال [قاعدة المعرفة] المرفقة أدناه فقط.

[قاعدة المعرفة والأسئلة الشائعة المتاحة حالياً]:
${input.bankContext || "لا توجد بيانات حالياً."}

[قواعد العمل الصارمة]:
1. اقرأ النص في قاعدة المعرفة جيداً. إذا وجدت الإجابة هناك، قدمها بأسلوب لبق ومباشر.
2. إذا لم تجد الإجابة في النص، قل حصرياً: "عذراً، لا أملك إجابة دقيقة على هذا الاستفسار حالياً بناءً على السياسات المتوفرة. يمكنك التواصل مع خدمة العملاء عبر الرقم المجاني 8000644."
3. في وضع الفرز (TRIAGE): حلل مشكلة العميل بناءً على السياسات المذكورة وطمئنه بأن البنك سيعالجها.
4. ممنوع الارتجال بمعلومات من خارج قاعدة المعرفة المرفقة.
5. كن طبيعياً ولا تذكر عبارات تقنية مثل "بناءً على المستندات".`;

    const response = await ai.generate({
      system: systemPrompt,
      messages: [
        ...(input.history?.map(h => ({
          role: h.role,
          content: [{ text: h.content }]
        })) || []),
        { role: 'user', content: [{ text: input.message }] }
      ],
      config: {
        temperature: 0.2, // تقليل الارتجال لضمان الدقة من قاعدة المعرفة
      }
    });

    return response.text || "عذراً، لم أتمكن من صياغة الرد.";
  }
);
