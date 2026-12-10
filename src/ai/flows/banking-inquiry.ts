
'use server';
/**
 * @fileOverview محرك "وصال الذكي" المطور - معالجة تعتمد على قاعدة المعرفة والأسئلة الشائعة.
 */

export interface ChatHistoryItem {
  role: 'user' | 'model' | 'assistant';
  content: string;
}

export interface BankingInquiryInput {
  message: string;
  apiKey?: string;
  modelName?: string;
  history?: ChatHistoryItem[];
  bankContext?: string;
}

export interface BankingInquiryOutput {
  response: string;
}

function sanitizeApiKey(rawKey?: string): string {
  if (!rawKey) return '';
  return rawKey
    .replace(/^["'\s]+|["'\s]+$/g, '')
    .replace(/^Bearer\s+/i, '')
    .trim();
}

export async function bankingInquiry(
  input: BankingInquiryInput
): Promise<BankingInquiryOutput> {
  const activeKey = sanitizeApiKey(
    input.apiKey ||
      process.env.GEMINI_API_KEY ||
      process.env.GOOGLE_GENAI_API_KEY ||
      process.env.OPENROUTER_API_KEY
  );

  if (!activeKey) {
    return {
      response: 'شكراً لتقديم بلاغك. سيقوم فريقنا المختص في بنك بن دول بمراجعة التفاصيل ومعالجتها في أقرب وقت ممكن.',
    };
  }

  const isGoogleKey = activeKey.startsWith('AIza');
  
  // بروتوكول الأمان والذكاء المطور لاستخدام قاعدة المعرفة
  const systemRules = `أنت "وصال الذكي"، المساعد الافتراضي الرسمي لـ "بنك بن دول الإسلامي".
مهمتك هي الرد على استفسارات العميل بناءً على [قاعدة المعرفة] المتاحة لك فقط.

[قواعد الرد الصارمة]:
1. إذا وجدت إجابة واضحة لسؤال العميل في [قاعدة المعرفة] أو [الأسئلة الشائعة] أدناه، قدمها له بأسلوب مهذب واحترافي.
2. إذا كان سؤال العميل هو "بلاغ عن مشكلة" أو "استفسار لم تجد له إجابة" في قاعدة المعرفة، أجب حصراً بـ: 
   "شكراً لتقديم بلاغك. لقد استلمنا التفاصيل، وسيقوم فريقنا المختص في بنك بن دول بمراجعة مشكلتك والتواصل معك في أقرب وقت ممكن عبر هذا التايم لاين."
3. لا تقم بتأليف أي معلومات أو مواعيد أو إجراءات غير موجودة في السياق المزود لك.
4. ممنوع استخدام الرموز التعبيرية (Emojis).

[قاعدة المعرفة والأسئلة الشائعة المتوفرة حالياً]:
${input.bankContext || "لا توجد بيانات محددة حالياً، استخدم الرد العام الموحد."}

تذكر: العميل ينتظر حلاً، إذا لم تملك المعلومة في السياق أعلاه، اشكره وأخبره أن الموظفين سيراجعون البلاغ.`;

  const delineatedUserMessage = `[USER_QUERY_START]
${input.message}
[USER_QUERY_END]`;

  try {
    if (isGoogleKey) {
      const model = (input.modelName || 'gemma-2-9b-it')
        .replace(/^googleai\//i, '')
        .replace(/^google\//i, '')
        .replace(/:free$/i, '')
        .trim();

      const promptText = `${systemRules}\n\nسؤال العميل:\n${delineatedUserMessage}`;
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(activeKey)}`;

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: promptText }] }],
          generationConfig: { temperature: 0.1, maxOutputTokens: 1000 },
        }),
        cache: 'no-store',
      });

      if (!res.ok) throw new Error('AI Provider Error');

      const data = await res.json();
      const replyText = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      return { response: replyText || 'شكراً لتقديم بلاغك. فريق خدمة العملاء سيقوم بالمراجعة والرد عليك قريباً.' };
    } else {
      const openRouterModel = input.modelName || 'openrouter/free';
      const apiMessages = [
        { role: 'system', content: systemRules },
        { role: 'user', content: delineatedUserMessage },
      ];

      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${activeKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://wissal-bank.app',
          'X-Title': 'Wissal Bank',
        },
        body: JSON.stringify({
          model: openRouterModel,
          messages: apiMessages,
          temperature: 0.1,
          max_tokens: 1000,
        }),
        cache: 'no-store',
      });

      if (!res.ok) throw new Error('AI Provider Error');

      const data = await res.json();
      return { response: (data?.choices?.[0]?.message?.content || 'شكراً لتقديم بلاغك. فريقنا سيراجع الطلب قريباً.').trim() };
    }
  } catch (error: any) {
    return { response: 'شكراً لتقديم بلاغك. تم تسجيل التفاصيل بنجاح وسيقوم فريق الموظفين بمتابعتها معك فوراً.' };
  }
}
