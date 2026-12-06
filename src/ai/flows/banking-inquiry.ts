'use server';
/**
 * @fileOverview محرك "وصال الذكي" - بنية Genkit 1.x المُصلحة لتعمل مع Gemma ومفتاح ديناميكي.
 */

import { genkit, z } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

const BankingInquiryInputSchema = z.object({
  message: z.string(),
  apiKey: z.string().optional(),
  modelName: z.string().optional(),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'model']),
        content: z.string(),
      })
    )
    .optional(),
});

export async function bankingInquiry(input: z.infer<typeof BankingInquiryInputSchema>) {
  // تنقية المفتاح من أي شوائب (علامات تنصيص أو مسافات) بشكل عدواني جداً
  const rawKey = (input.apiKey || process.env.GEMINI_API_KEY || process.env.GOOGLE_GENAI_API_KEY || '').trim();
  const activeKey = rawKey.replace(/['"\s\t\n\r]/g, '').trim();

  if (!activeKey) {
    return {
      response: '[خطأ في الإعداد]: يرجى التأكد من وجود مفتاح Google AI Studio في إعدادات البيئة (Secrets).',
    };
  }

  try {
    // تهيئة Genkit ديناميكياً بالمفتاح المنظف
    const dynamicAi = genkit({
      plugins: [googleAI({ apiKey: activeKey })],
    });

    // استخدام gemma-2-9b-it كخيار افتراضي مستقر
    const selectedModel = input.modelName || 'googleai/gemma-2-9b-it';

    const historyText =
      input.history && input.history.length > 0
        ? `سجل المحادثة السابق:\n${input.history
            .map((m) => `- ${m.role === 'user' ? 'العميل' : 'وصال'}: ${m.content}`)
            .join('\n')}\n\n`
        : '';

    const fullPrompt = `أنت "وصال الذكي"، المساعد الافتراضي الرسمي لبنك بن دول.
مهمتك مساعدة العملاء في استفساراتهم البنكية العامة بمهنية وود.
أجب دائماً باللغة العربية بأسلوب واضح ومبسط ومختصر.
ممنوع استخدام الرموز التعبيرية (الإيموجي) نهائياً في الرد.

${historyText}سؤال العميل الحالي: ${input.message}`;

    const { text } = await dynamicAi.generate({
      model: selectedModel,
      prompt: fullPrompt,
      config: {
        temperature: 0.1,
        maxOutputTokens: 2000,
      },
    });

    if (!text || !text.trim()) {
      throw new Error('الموديل لم يرجع أي إجابة نصية.');
    }

    return { response: text.trim() };
  } catch (error: any) {
    console.error('AI Request Failed:', error);
    return {
      response: `[خطأ تقني للتشخيص]: ${error.message || 'فشل الاتصال بمحرك الذكاء الاصطناعي'}`,
    };
  }
}
