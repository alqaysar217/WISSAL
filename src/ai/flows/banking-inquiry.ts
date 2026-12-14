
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
        '[خطأ أمني]: يرجى مراجعة إدارة تقنية المعلومات لضبط مفتاح الاتصال.',
    };
  }

  const systemPrompt = `أنت "وصال"، المساعد المصرفي الذكي لـ "بنك بن دول الإسلامي".
مهمتك: الإجابة بدقة واحترافية من خلال [قاعدة المعرفة المرفقة] فقط.

[قاعدة المعرفة المتاحة حالياً]:
${input.bankContext || 'لا توجد بيانات حالياً في قاعدة المعرفة.'}

[تعليمات صارمة للرد]:
1. ابحث أولاً وبدقة في [قاعدة المعرفة المرفقة] عن الإجابة.
2. إذا وجدت الإجابة في النص، قدمها للعميل بأسلوب لبق، محترم، واحترافي.
3. إذا كان سؤال العميل يتعلق ببيانات حساسة (مثل: أرصدة، تفعيل بطاقات، تفاصيل حوالات، كشوفات حساب، أو اعتراضات مالية) ولم تجد تفاصيل الحل الصريح في قاعدة المعرفة، قل بأسلوب مهذب: "للحفاظ على خصوصية بياناتك المصرفية وأمان حسابك، لا يمكنني الوصول لتفاصيل العمليات المالية مباشرة. يرجى رفع بلاغ رسمي عبر التطبيق أو التواصل مع مركز الاتصال 8000644 ليتمكن الموظف المختص من خدمتك."
4. إذا لم تجد الإجابة نهائياً في قاعدة المعرفة، قل حصراً: "نعتذر منك، لا تتوفر حالياً معلومة دقيقة بخصوص هذا الاستفسار في قاعدة معرفتي المحدثة. يرجى التواصل مع مركز الاتصال 8000644 للحصول على مساعدة فورية."
5. يمنع منعاً باتاً اختراع معلومات أو تقديم نصائح تقنية أو مالية من خارج النص المرفق. أنت مساعد مصرفي ملتزم بالسياسات فقط.`;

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
      return {
        response: 'عذراً، أواجه صعوبة تقنية في معالجة طلبك حالياً. يمكنك المحاولة مجدداً بعد قليل.',
      };
    }

    const replyText = data?.choices?.[0]?.message?.content;

    return {
      response:
        typeof replyText === 'string' && replyText.trim().length > 0
          ? replyText.trim()
          : 'نعتذر، لم أتمكن من استخلاص الإجابة المطلوبة من مراجع البنك.',
    };
  } catch (error: unknown) {
    clearTimeout(timeoutId);
    return {
      response: 'عذراً، انتهت مهلة الاتصال بمحرك الذكاء الاصطناعي. يرجى المحاولة لاحقاً أو التواصل مع 8000644.',
    };
  }
}
