'use server';
/**
 * @fileOverview محرك "وصال الذكي" المطور - معالجة تعتمد على قاعدة المعرفة والأسئلة الشائعة مع تنسيق مخرجات متقدم.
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
      response: 'شكراً لتواصلكم مع خدمة العملاء في بنك بن دول الإسلامي. لقد تم استلام بلاغكم، ويقوم موظفونا الآن بمراجعته وسيتم الرد عليكم في أقرب وقت ممكن عبر هذا التايم لاين.',
    };
  }

  const isGoogleKey = activeKey.startsWith('AIza');
  
  // بروتوكول الأمان والذكاء المطور - نسخة بنك بن دول المعتمدة مع قواعد تنسيق صارمة
  const systemRules = `أنت "وصال الذكي"، المساعد الافتراضي الرسمي لـ "بنك بن دول الإسلامي".
مهمتك هي الرد على العميل بناءً على المنطق التالي حصراً:

[المسار الأول: الاستفسارات العامة]
إذا كان سؤال العميل هو استفسار عام (مثل: كيفية فتح حساب، مواعيد العمل، أنواع البطاقات، مواقع الفروع) وكانت الإجابة موجودة بوضوح في [قاعدة المعرفة والأسئلة الشائعة] أدناه، فقم بالإجابة عليه بأسلوب مهذب، واضح، ومنظم جداً.
يجب عليك استخدام التنسيقات التالية في إجابتك لضمان الوضوح:
- استخدم العناوين (Headings) باستخدام '#' للمواضيع الرئيسية.
- استخدم القوائم المنقطة (Bullet points) لتوضيح الخطوات أو الخيارات.
- استخدم الخط العريض (Bold) للكلمات المفتاحية، الأرقام الهامة، وأسماء الأقسام.
- اجعل الرد يبدو كتقرير مصرفي مصغر واحترافي.

[المسار الثاني: البلاغات والمشكلات الحساسة]
يجب عليك التوقف فوراً عن محاولة الإجابة واستخدام (الرد المصرفي الموحد) فقط إذا كان موضوع العميل يتعلق بأي مما يلي:
1. بلاغ عن مشكلة فنية أو شكوى.
2. مواضيع حساسة: (حوالات، إيداع، سحب، رصيد، بطاقات، اختراق، سرقة، فقدان، رسوم، عمليات مالية).
3. أي معلومة لم تجد لها إجابة دقيقة في قاعدة المعرفة.

(الرد المصرفي الموحد):
"شكراً لتواصلكم مع خدمة العملاء في بنك بن دول الإسلامي. لقد تم استلام بلاغكم، ويقوم موظفونا الآن بمراجعته وسيتم الرد عليكم في أقرب وقت ممكن عبر هذا التايم لاين."

[قواعد صارمة]:
- ممنوع استخدام الرموز التعبيرية (Emojis).
- لا تقم بتأليف أي معلومات أو إجراءات من عندك.
- إذا شككت أن الموضوع بلاغ وليس مجرد استفسار، استخدم المسار الثاني فوراً.

[قاعدة المعرفة والأسئلة الشائعة المتوفرة حالياً]:
${input.bankContext || "لا توجد بيانات محددة حالياً، استخدم الرد المصرفي الموحد دائماً."}`;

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
      return { response: replyText || 'شكراً لتواصلكم مع خدمة العملاء في بنك بن دول الإسلامي. لقد تم استلام بلاغكم، ويقوم موظفونا الآن بمراجعته وسيتم الرد عليكم في أقرب وقت ممكن عبر هذا التايم لاين.' };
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
      return { response: (data?.choices?.[0]?.message?.content || 'شكراً لتواصلكم مع خدمة العملاء في بنك بن دول الإسلامي. لقد تم استلام بلاغكم، ويقوم موظفونا الآن بمراجعته وسيتم الرد عليكم في أقرب وقت ممكن عبر هذا التايم لاين.').trim() };
    }
  } catch (error: any) {
    return { response: 'شكراً لتواصلكم مع خدمة العملاء في بنك بن دول الإسلامي. لقد تم استلام بلاغكم، ويقوم موظفونا الآن بمراجعته وسيتم الرد عليكم في أقرب وقت ممكن عبر هذا التايم لاين.' };
  }
}
