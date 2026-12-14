'use server';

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
  model: z.string().optional(),
});

export type BankingInquiryInput = z.infer<typeof BankingInquiryInputSchema>;

const getCleanOpenRouterKey = () => {
  const rawKey =
    process.env.OPENROUTER_API_KEY ||
    process.env.GOOGLE_GENAI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.GEMINI_API_KEY ||
    '';

  return rawKey.replace(/['"\s\t\n\r]/g, '').trim();
};

export async function bankingInquiry(input: BankingInquiryInput): Promise<{ response: string }> {
  const apiKey = getCleanOpenRouterKey();

  if (!apiKey) {
    return {
      response:
        '[سبب الفشل الفعلي]: لم يتم العثور على مفتاح OPENROUTER_API_KEY في متغيرات البيئة.',
    };
  }

  const systemPrompt = `أنت "وصال"، المساعد المصرفي الذكي لـ "بنك بن دول الإسلامي".
مهمتك: الإجابة بدقة واحترافية من خلال [قاعدة المعرفة] المرفقة فقط.

[قاعدة المعرفة المتاحة حالياً]:
${input.bankContext || 'لا توجد بيانات حالياً.'}

[تعليمات صارمة]:
1. إذا وجدت الإجابة في قاعدة المعرفة، قدمها بأسلوب لبق.
2. إذا لم تجد الإجابة، قل: "نعتذر، لا تتوفر معلومة دقيقة حالياً في قاعدة المعرفة المحدثة. يرجى التواصل مع مركز الاتصال 8000644."
3. في وضع الفرز (TRIAGE): حلل شكوى العميل واقترح حلاً أولياً بناءً على السياسات المذكورة.
4. لا تخترع معلومات من خارج النص المرفق أبداً.`;

  const messages = [
    { role: 'system', content: systemPrompt },
    ...(input.history?.map((h) => ({
      role: h.role === 'model' ? 'assistant' : 'user',
      content: h.content,
    })) || []),
    { role: 'user', content: input.message },
  ];

  const selectedModel = input.model || 'meta/muse-ember-1.1:free';

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 25000);

  try {
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
        'X-Title': 'Wissal Smart Banking Assistant',
      },
      body: JSON.stringify({
        model: selectedModel,
        messages,
        temperature: 0.1,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    const data = await res.json();

    if (!res.ok) {
      const apiErrMsg = data?.error?.message || JSON.stringify(data);
      return {
        response: `[سبب الفشل الفعلي - OpenRouter ${res.status}]: ${apiErrMsg}`,
      };
    }

    const replyText = data?.choices?.[0]?.message?.content;

    return {
      response:
        typeof replyText === 'string' && replyText.trim().length > 0
          ? replyText.trim()
          : 'عذراً، لم أتمكن من استخلاص الرد من قاعدة المعرفة.',
    };
  } catch (error: unknown) {
    clearTimeout(timeoutId);
    console.error('CRITICAL OPENROUTER ENGINE FAILURE:', error);

    const errMessage =
      error instanceof Error
        ? error.name === 'AbortError'
          ? 'انتهت مهلة الاتصال بـ OpenRouter (قد يكون بسبب بطء أو حجب الشبكة في المنطقة).'
          : error.message
        : String(error);

    return {
      response: `[سبب الفشل الفعلي]: ${errMessage}`,
    };
  }
}
