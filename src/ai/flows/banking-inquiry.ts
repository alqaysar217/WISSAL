'use server';
/**
 * @fileOverview محرك "وصال الذكي" المطور لنموذج Gemma 3.
 * تم دمج التعليمات في رسالة المستخدم لضمان التوافقية ومنع أخطاء 400.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const BankingInquiryInputSchema = z.object({
  message: z.string().describe('رسالة العميل'),
  mode: z.enum(['INQUIRY', 'TRIAGE']).optional().default('INQUIRY'),
  bankContext: z.string().optional().describe('السياسات والأسئلة الشائعة المستخرجة من قاعدة المعرفة'),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'model']),
        content: z.string(),
      })
    )
    .optional(),
});

export type BankingInquiryInput = z.infer<typeof BankingInquiryInputSchema>;

/**
 * الوظيفة الأساسية لاستدعاء الذكاء الاصطناعي مع دمج السياق والتعليمات.
 */
export async function bankingInquiry(input: BankingInquiryInput): Promise<{ response: string }> {
  try {
    const instructions = `أنت "وصال"، المساعد المصرفي الذكي لـ "بنك بن دول الإسلامي".
مهمتك: الإجابة بدقة واحترافية من خلال [قاعدة المعرفة] المرفقة فقط.

[قاعدة المعرفة المتاحة حالياً]:
${input.bankContext || 'لا توجد بيانات حالياً.'}

[تعليمات صارمة]:
1. إذا وجدت الإجابة في قاعدة المعرفة، قدمها بأسلوب لبق.
2. إذا لم تجد الإجابة، قل: "نعتذر، لا تتوفر معلومة دقيقة حالياً في قاعدة المعرفة المحدثة. يرجى التواصل مع مركز الاتصال 8000644."
3. في وضع الفرز (TRIAGE): حلل شكوى العميل واقترح حلاً أولياً بناءً على السياسات المذكورة.
4. لا تخترع معلومات من خارج النص المرفق أبداً.`;

    // دمج التعليمات مع الرسالة لأن نماذج Gemma تفضل هذا الأسلوب عبر Google AI API
    const mergedMessage = `${instructions}\n\n---\nرسالة العميل الحالية:\n${input.message}`;

    const response = await ai.generate({
      model: 'googleai/gemma-3-27b-it',
      messages: [
        ...(input.history?.map((h) => ({
          role: h.role,
          content: [{ text: h.content }],
        })) || []),
        { role: 'user', content: [{ text: mergedMessage }] },
      ],
      config: {
        temperature: 0.1,
      },
    });

    return {
      response: response.text || 'عذراً، لم أتمكن من استخلاص الرد من قاعدة المعرفة.',
    };
  } catch (error) {
    console.error('CRITICAL AI ENGINE FAILURE:', error);
    return {
      response:
        input.mode === 'TRIAGE'
          ? 'شكراً لتواصلكم مع بنك بن دول. تم استلام بلاغكم وسيقوم فريقنا بمراجعته بناءً على السياسات المعتمدة.'
          : 'عذراً، أواجه صعوبة تقنية مؤقتة في الاتصال بمحرك Gemma. يرجى المحاولة لاحقاً أو الاتصال بـ 8000644.',
    };
  }
}
