'use server';
/**
 * @fileOverview محرك "وصال الذكي" المطور لنموذج Gemma 2.
 * تم تبسيط المخرجات وتعطيل فلاتر الأمان لضمان عدم الانهيار والالتزام بقاعدة المعرفة.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const BankingInquiryInputSchema = z.object({
  message: z.string().describe('رسالة العميل'),
  mode: z.enum(['INQUIRY', 'TRIAGE']).optional().default('INQUIRY'),
  bankContext: z.string().optional().describe('السياسات والأسئلة الشائعة المستخرجة من قاعدة المعرفة'),
  history: z.array(z.object({
    role: z.enum(['user', 'model']),
    content: z.string()
  })).optional(),
});

export type BankingInquiryInput = z.infer<typeof BankingInquiryInputSchema>;

/**
 * الوظيفة الأساسية لاستدعاء الذكاء الاصطناعي مع معالجة الأخطاء الفائقة.
 */
export async function bankingInquiry(input: BankingInquiryInput): Promise<{ response: string }> {
  try {
    const systemPrompt = `أنت "وصال"، المساعد المصرفي الذكي لـ "بنك بن دول الإسلامي".
مهمتك: الإجابة بدقة واحترافية من خلال [قاعدة المعرفة] المرفقة فقط.

[قاعدة المعرفة المتاحة حالياً]:
${input.bankContext || "لا توجد بيانات حالياً."}

[تعليمات صارمة]:
1. إذا وجدت الإجابة في قاعدة المعرفة، قدمها بأسلوب لبق.
2. إذا لم تجد الإجابة، قل: "نعتذر، لا تتوفر معلومة دقيقة حالياً في قاعدة المعرفة المحدثة. يرجى التواصل مع مركز الاتصال 8000644."
3. في وضع الفرز (TRIAGE): حلل شكوى العميل واقترح حلاً أولياً بناءً على السياسات المذكورة.
4. لا تخترع معلومات من خارج النص المرفق أبداً.`;

    const response = await ai.generate({
      // لا نحدد الموديل هنا ليعتمد على الموديل الافتراضي في genkit.ts (Gemma2)
      system: systemPrompt,
      messages: [
        ...(input.history?.map(h => ({
          role: h.role,
          content: [{ text: h.content }]
        })) || []),
        { role: 'user', content: [{ text: input.message }] }
      ],
      config: {
        temperature: 0.1, // تقليل العشوائية لأقصى درجة
        // تعطيل فلاتر الحجب التي تتسبب في انهيار الموديل عند قراءة سياسات البنك
        safetySettings: [
          { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
          { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
          { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
          { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
        ],
      }
    });

    return { response: response.text || "عذراً، لم أتمكن من استخلاص الرد من قاعدة المعرفة." };
  } catch (error) {
    console.error("CRITICAL AI ENGINE FAILURE:", error);
    return {
      response: input.mode === 'TRIAGE' 
        ? "شكراً لتواصلكم مع بنك بن دول. تم استلام بلاغكم وسيقوم فريقنا بمراجعته بناءً على السياسات المعتمدة."
        : "عذراً، أواجه صعوبة تقنية مؤقتة في الاتصال بمحرك Gemma. يرجى المحاولة لاحقاً أو الاتصال بـ 8000644."
    };
  }
}
