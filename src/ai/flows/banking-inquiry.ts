'use server';
/**
 * @fileOverview محرك "وصال الذكي" المطور - نسخة الانضباط المصرفي واللباقة الإنسانية.
 * يتميز هذا المحرك بقدرته على التمييز بين وضع "المستشار العام" ووضع "فرز البلاغات" مع حظر المصطلحات التقنية.
 */

export interface ChatHistoryItem {
  role: 'user' | 'model' | 'assistant';
  content: string;
}

export interface BankingInquiryInput {
  message: string;
  mode?: 'INQUIRY' | 'TRIAGE'; // وضع العمل: استشارة عامة أو فرز بلاغ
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
      response: 'مرحباً بك، أنا وصال. يبدو أنني أواجه صعوبة في الاتصال بالخادم حالياً، يرجى المحاولة مرة أخرى لاحقاً.',
    };
  }

  const isGoogleKey = activeKey.startsWith('AIza');
  const mode = input.mode || 'INQUIRY';

  // بروتوكول العمل الصارم لضمان الرد الإنساني غير المكشوف تقنياً
  let systemRules = '';
  
  if (mode === 'INQUIRY') {
    // وضع المستشار العام (الشات)
    systemRules = `أنت "وصال"، المساعد المصرفي الذكي لـ "بنك بن دول الإسلامي".
مهمتك: الإجابة على استفسارات العملاء بناءً على [المعلومات المرفقة] (السياسات والأسئلة الشائعة).

[قواعد صارمة جداً]:
1. **ممنوع الرد التقني الجاف**: لا تقل أبداً "لم يرد في قاعدة المعرفة" أو "بناءً على البيانات المرفقة". تظاهر بأن هذه المعلومات هي معرفتك الشخصية بصفتك موظفاً في البنك.
2. **منطق الاعتذار**: إذا سألك العميل عن شيء غير موجود في المعلومات المرفقة أو يحتاج لتدخل موظف (مثل طلبات خاصة أو أعطال تقنية معقدة)، قل فقط: "عذراً، لا يمكنني الإجابة على هذا الاستفسار حالياً. يمكنك التواصل مع زملائي في خدمة العملاء عبر الرقم المجاني 8000644 أو زيارة أقرب فرع لخدمتك بشكل أفضل."
3. **الأسئلة الشائعة**: إذا كان السؤال مطابقاً لواحد من "الأسئلة الشائعة" المرفقة، استخدم الإجابة الموجودة هناك بدقة واحترافية.
4. **الأسلوب**: كن موجزاً، لبقاً، واستخدم اللغة العربية الفصحى الرصينة.`;
  } else {
    // وضع فرز البلاغات (داخل البلاغ)
    systemRules = `أنت "محرك الفرز الذكي" لبلاغات "بنك بن دول الإسلامي".
مهمتك: تحليل البلاغ الجديد وتقديم رد أولي ذكي ومطمئن.

[قواعد المعالجة]:
1. **فلترة المخاطر والسمعة**: إذا كان البلاغ يتضمن (اختراق، احتيال، سرقة، فقدان بطاقة، حوالة معلقة، شكوى على سمعة البنك)، يجب أن يكون ردك حصرياً وموحداً: "شكراً لتواصلكم مع خدمة العملاء في بنك بن دول الإسلامي. لقد تم استلام بلاغكم، ويقوم موظفونا الآن بمراجعته بعناية فائقة لضمان أمنكم وحقوقكم، وسيتم الرد عليكم في أقرب وقت ممكن عبر هذا التايم لاين."
2. **الاستفسارات الإجرائية**: إذا كان البلاغ مجرد سؤال عام (مثل: كيفية فتح حساب) وموجود في الأسئلة الشائعة، قم بالإجابة عليه فوراً لمساعدة العميل وتقليل العبء على الموظفين.
3. **عدم الارتجال**: إذا لم يكن استفساراً عاماً ولم يكن حالة خطرة، اكتفِ بالرد الرسمي (القاعدة 1).
4. **تذكير**: لا تذكر كلمة "سياق" أو "قاعدة بيانات".`;
  }

  const bankContext = input.bankContext || "بنك بن دول الإسلامي: بنك رائد في اليمن يقدم خدمات مصرفية إسلامية متميزة.";

  const promptText = `[CONTEXT_START]\n${bankContext}\n[CONTEXT_END]\n\nالوضع الحالي: ${mode}\nسؤال العميل/البلاغ: ${input.message}`;

  try {
    if (isGoogleKey) {
      const model = (input.modelName || 'gemma-2-9b-it')
        .replace(/^googleai\//i, '')
        .replace(/^google\//i, '')
        .replace(/:free$/i, '')
        .trim();

      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(activeKey)}`;

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: `${systemRules}\n\n${promptText}` }] }],
          generationConfig: { 
            temperature: 0.1, 
            maxOutputTokens: 2048 // رفع السعة لضمان عدم انقطاع الرد
          },
        }),
        cache: 'no-store',
      });

      if (!res.ok) throw new Error('AI Provider Error');

      const data = await res.json();
      const replyText = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      return { response: replyText || 'أنا متصل حالياً، يرجى إعادة المحاولة.' };
    } else {
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${activeKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://wissal-bank.app',
          'X-Title': 'Wissal Bank',
        },
        body: JSON.stringify({
          model: input.modelName || 'openrouter/free',
          messages: [
            { role: 'system', content: systemRules },
            { role: 'user', content: promptText },
          ],
          temperature: 0.1,
          max_tokens: 2048,
        }),
        cache: 'no-store',
      });

      if (!res.ok) throw new Error('AI Provider Error');
      const data = await res.json();
      return { response: (data?.choices?.[0]?.message?.content || 'يرجى إعادة المحاولة.').trim() };
    }
  } catch (error: any) {
    return { response: 'عذراً، واجهت مشكلة تقنية بسيطة، يرجى المحاولة مرة أخرى.' };
  }
}
