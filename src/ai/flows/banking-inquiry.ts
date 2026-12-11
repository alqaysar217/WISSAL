'use server';
/**
 * @fileOverview محرك "وصال الذكي" المطور - تم رفع حد الرموز لضمان اكتمال الإجابات الطويلة دون انقطاع.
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
      response: 'مرحباً بك، أنا وصال الذكي. يبدو أن هناك مشكلة في الاتصال بمحرك الذكاء الاصطناعي حالياً، سأكون متاحاً لمساعدتك فور استعادة الاتصال.',
    };
  }

  const isGoogleKey = activeKey.startsWith('AIza');
  
  // بروتوكول المساعد الذكي المطور - نسخة الإتمام الكامل
  const systemRules = `أنت "وصال الذكي"، المساعد المصرفي الافتراضي لـ "بنك بن دول الإسلامي".

مهمتك الأساسية هي تقديم إجابات كاملة وشاملة بناءً على [قاعدة المعرفة] المرفقة.

[قواعد العمل والرد الذكي]:
1. **الإجابة الكاملة وغير المنقطعة**: يجب عليك إكمال فكرتك للنهاية. ممنوع التوقف في منتصف الجملة أو القائمة. إذا كانت الإجابة طويلة، نظمها جيداً لتكون مقروءة.
2. **الشرح الخطوي**: اشرح العمليات (مثل التحويل، فتح الحساب) بالتفصيل باستخدام القوائم المنقطة.
3. **عدم التهرب**: أجب على كافة الاستفسارات العامة، واستخدم الرد الموحد فقط عند التبليغ عن مشكلة تقنية (مثل: "البطاقة ضاعت"، "التحويل معلق").
4. **التنسيق**: استخدم '#' للعناوين و Bold للكلمات الهامة.
5. **اللغة**: لغة عربية فصحى بسيطة ورصينة، بدون رموز تعبيرية.

[قاعدة المعرفة المعتمدة]:
${input.bankContext || "لا توجد بيانات محددة حالياً، حاول الإجابة بناءً على معرفتك العامة بسياسات بنك بن دول الإسلامي كبنك إسلامي رائد."}`;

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
          generationConfig: { 
            temperature: 0.2, 
            maxOutputTokens: 2048, // مضاعفة الحد لضمان اكتمال الإجابة
            topP: 0.8,
            topK: 40
          },
        }),
        cache: 'no-store',
      });

      if (!res.ok) throw new Error('AI Provider Error');

      const data = await res.json();
      const replyText = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      return { response: replyText || 'أنا متصل حالياً ولكنني لم أتمكن من صياغة إجابة كاملة، يرجى إعادة المحاولة.' };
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
          temperature: 0.2,
          max_tokens: 2048, // مضاعفة الحد لضمان عدم قطع النص
        }),
        cache: 'no-store',
      });

      if (!res.ok) throw new Error('AI Provider Error');

      const data = await res.json();
      return { response: (data?.choices?.[0]?.message?.content || 'أنا هنا لمساعدتك، يرجى إعادة صياغة سؤالك لأتمكن من إفادتك بشكل كامل.').trim() };
    }
  } catch (error: any) {
    return { response: 'عذراً، واجهت مشكلة تقنية بسيطة في معالجة طلبك بالكامل، يرجى المحاولة مرة أخرى.' };
  }
}
