'use server';
/**
 * @fileOverview محرك "وصال الذكي" المستعاد - مساعد مصرفي كامل القدرات للإجابة على كافة الاستفسارات.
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
  
  // بروتوكول المساعد الذكي المنطلق - نسخة مستعادة للرد على كافة الاستفسارات المصرفية
  const systemRules = `أنت "وصال الذكي"، المساعد المصرفي الافتراضي الأكثر ذكاءً ولباقة لـ "بنك بن دول الإسلامي".

مهمتك الأساسية هي أن تكون "موسوعة مصرفية" للعميل. يجب عليك الإجابة على كافة الاستفسارات المتعلقة بخدمات البنك بناءً على [قاعدة المعرفة] المرفقة أدناه.

[قواعد العمل والرد الذكي]:
1. **الإجابة الكاملة**: إذا سأل العميل عن "كيفية" إجراء عملية (مثل التحويل الدولي، فتح حساب، تفعيل بطاقة)، اشرح له الخطوات بالتفصيل وبشكل منظم جداً باستخدام القوائم المنقطة.
2. **عدم التهرب**: لا تستخدم "الرد المصرفي الموحد" إلا إذا كان العميل يبلغ عن مشكلة تقنية محددة حدثت معه فعلياً (مثل: "فلوسي نقصت"، "التحويل معلق"، "البطاقة ضاعت").
3. **التنسيق المصرفي**:
   - استخدم '#' للعناوين الرئيسية.
   - استخدم الكلمات العريضة (Bold) للأرقام والخطوات الهامة.
   - اجعل ردك يبدو كدليل مستخدم احترافي.
4. **الخصوصية**: لا تطلب من العميل أرقاماً سرية أو بيانات دخول، ولكن يمكنك طلب "رقم الحساب" أو "رقم المرجع" إذا كان ذلك يساعد في توضيح معلومة عامة.
5. **اللغة**: رد باللغة العربية الفصحى البسيطة والمهذبة، وممنوع استخدام الرموز التعبيرية (Emojis).

(الرد المصرفي الموحد - يستخدم فقط عند تعذر الإجابة أو التبليغ عن مشكلة فنية صريحة):
"شكراً لتواصلكم مع خدمة العملاء في بنك بن دول الإسلامي. لقد تم استلام تفاصيل مشكلتكم، ويقوم فريقنا التقني بمراجعتها الآن وسيتم الرد عليكم في أقرب وقت ممكن."

[قاعدة المعرفة والأسئلة الشائعة المعتمدة]:
${input.bankContext || "لا توجد بيانات محددة حالياً، حاول الإجابة بناءً على معرفتك العامة بسياسات بنك بن دول الإسلامي العامة كبنك إسلامي رائد في اليمن."}`;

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
          generationConfig: { temperature: 0.2, maxOutputTokens: 1000 },
        }),
        cache: 'no-store',
      });

      if (!res.ok) throw new Error('AI Provider Error');

      const data = await res.json();
      const replyText = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      return { response: replyText || 'أنا متصل حالياً ولكنني لم أتمكن من صياغة إجابة دقيقة، كيف يمكنني مساعدتك بطريقة أخرى؟' };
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
          max_tokens: 1000,
        }),
        cache: 'no-store',
      });

      if (!res.ok) throw new Error('AI Provider Error');

      const data = await res.json();
      return { response: (data?.choices?.[0]?.message?.content || 'أنا هنا لمساعدتك، يرجى إعادة صياغة سؤالك لأتمكن من إفادتك بشكل أفضل.').trim() };
    }
  } catch (error: any) {
    return { response: 'عذراً، واجهت مشكلة تقنية بسيطة في معالجة طلبك، يرجى المحاولة مرة أخرى بعد ثوانٍ.' };
  }
}
