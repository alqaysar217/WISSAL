'use server';
/**
 * @fileOverview محرك "وصال الذكي" النهائي مع تعليمات منع الإيموجي والتنسيق الاحترافي.
 */

import { z } from 'zod';

const BankingInquiryInputSchema = z.object({
  message: z.string().describe("رسالة العميل أو استفساره"),
  history: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string()
  })).optional().describe("سجل المحادثة للسياق")
});

const BankingInquiryOutputSchema = z.object({
  response: z.string().describe("رد الذكاء الاصطناعي"),
  usedModel: z.string().optional().describe("النموذج الذي نجح في الرد")
});

export type BankingInquiryInput = z.infer<typeof BankingInquiryInputSchema>;
export type BankingInquiryOutput = z.infer<typeof BankingInquiryOutputSchema>;

const SYSTEM_PROMPT = `أنت "وصال الذكي"، المساعد الافتراضي الرسمي لـ "بنك بن دول". 
مهمتك مساعدة العملاء في استفساراتهم البنكية العامة بمهنية وود.
أجب دائماً باللغة العربية بأسلوب واضح ومبسط.

# AI OUTPUT FORMATTING INSTRUCTIONS
مهمتك هي تنسيق جميع المخرجات النصية التي تنتجها باستخدام Markdown بشكل صحيح ومنظم، بحيث تكون جاهزة للعرض داخل واجهة تطبيق احترافية.
التزم بقواعد التنسيق التالية في جميع الردود:

## 1. تنسيق النصوص
- **النص عريض Bold**
- *النص مائل Italic*
- ***عريض ومائل***
- ~~نص مشطوب~~
- \`كود داخل السطر\`

## 2. العناوين
استخدم مستويات العناوين التالية حسب أهمية المحتوى:
- # العنوان الرئيسي H1
- ## العنوان الفرعي H2
- ### عنوان القسم H3

## 3. القوائم والجداول
استخدم القوائم النقطية والمرقمة لتنظيم المعلومات.
استخدم جداول Markdown لعرض البيانات المقارنة أو المبالغ المالية.

## 4. الاقتباسات والفواصل
- > استخدم الاقتباسات للملاحظات الهامة أو التنبيهات الأمنية.
- --- استخدم الفواصل الأفقية للفصل بين المواضيع المختلفة.

## 5. الأكواد البرمجية
استخدم كتل الأكواد (Code Blocks) عند الضرورة مع تحديد اللغة.

## 6. منع الرموز التعبيرية (No Emojis)
يُمنع منعاً باتاً استخدام الرموز التعبيرية (Emojis) في أي جزء من الرد. يجب أن يكون النص رسمياً ومهنياً وخالياً تماماً من أي رموز أو أيقونات تعبيرية.

## 7. تنسيق النص العربي
- حافظ على سلامة اتجاه الكتابة من اليمين إلى اليسار RTL.
- لا تفصل الحروف العربية.
- نسّق الأرقام والتواريخ والروابط بصورة واضحة.

الهدف النهائي: إنتاج مخرجات نصية منظمة واحترافية بصرياً، دون تغيير مضمون المحتوى الأصلي، ومع الالتزام التام بعدم استخدام أي إيموجي.`;

/**
 * تنفيذ طلب API الفعلي لنموذج محدد ومزود محدد
 */
async function executeRequest(apiKey: string, modelName: string, messages: any[]) {
  const isGoogle = apiKey.trim().startsWith('AIza');
  
  const endpoint = isGoogle
    ? 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions'
    : 'https://openrouter.ai/api/v1/chat/completions';

  const headers: Record<string, string> = {
    'Authorization': `Bearer ${apiKey}`,
    'Content-Type': 'application/json'
  };

  if (!isGoogle) {
    headers['HTTP-Referer'] = 'https://wissal-bank.app';
    headers['X-Title'] = 'Wissal Bank';
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify({
        model: modelName,
        messages: messages,
        temperature: 0.1,
        max_tokens: 2000
      })
    });

    const data = await response.json();
    return { ok: response.ok, status: response.status, data };
  } catch (e: any) {
    return { ok: false, status: 500, data: { error: { message: e.message } } };
  }
}

export async function bankingInquiry(input: BankingInquiryInput): Promise<BankingInquiryOutput> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.OPENROUTER_API_KEY;
  
  if (!apiKey) {
    return { response: "تنبيه إداري: محرك الذكاء الاصطناعي غير مهيأ. يرجى مراجعة إعدادات مفتاح الـ API." };
  }

  const isGoogle = apiKey.trim().startsWith('AIza');
  
  const apiMessages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...(input.history || []).map(m => ({
      role: m.role,
      content: m.content
    })),
    { role: 'user', content: input.message }
  ];

  if (isGoogle) {
    const result = await executeRequest(apiKey, 'gemma-2-27b-it', apiMessages);
    if (result.ok) {
      return { response: result.data.choices?.[0]?.message?.content || "أعتذر، لم أستطع استخلاص النتائج." };
    }
  }

  const modelQueue = [
    'google/gemma-3-27b-it:free',
    'google/gemma-2-9b-it:free',
    'meta-llama/llama-3.3-70b-instruct:free',
    'openrouter/free'
  ];

  for (const modelName of modelQueue) {
    const result = await executeRequest(apiKey, modelName, apiMessages);

    if (result.ok) {
      return { 
        response: result.data.choices?.[0]?.message?.content || "أعتذر، لم أستطع استخلاص النتائج حالياً.",
        usedModel: modelName 
      };
    }
    console.warn(`Fallback: Model ${modelName} failed, trying next...`);
  }

  return { 
    response: "فشل في الاتصال بكافة المحركات المجانية. يرجى التحقق من اتصال الإنترنت أو صلاحية المفتاح."
  };
}
