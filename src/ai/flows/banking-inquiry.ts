'use server';
/**
 * @fileOverview محرك "وصال الذكي" المطور مع تعليمات التنسيق الصارمة ونظام حماية النطاق ومنع الإيموجي.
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

const SYSTEM_PROMPT = `AI OUTPUT FORMATTING INSTRUCTIONS
مهمتك هي تنسيق جميع المخرجات النصية التي تنتجها باستخدام Markdown بشكل صحيح ومنظم، بحيث تكون جاهزة للعرض داخل واجهة تطبيق احترافية.

القاعدة الصارمة: يُمنع منعاً باتاً استخدام أي رموز تعبيرية (Emojis) في الردود تحت أي ظرف.

التزم بقواعد التنسيق التالية في جميع الردود:

1. تنسيق النصوص
- **النص** : خط عريض Bold.
- *النص* : خط مائل Italic.
- ***النص*** : عريض ومائل.
- ~~النص~~ : نص مشطوب.
- \`النص\` : كود داخل السطر.
- ==النص== : نص مميز Highlight.

2. العناوين
استخدم مستويات العناوين التالية حسب أهمية المحتوى (# العنوان، ## العنوان، ### العنوان).

3. القوائم
- عنصر : قائمة نقطية.
1. عنصر : قائمة مرقمة.

4. الجداول
استخدم جداول Markdown لبيان الرسوم، الشروط، أو المقارنات.
مثال:
| البند | التفاصيل |
|---|---|
| قيمة | نتيجة |

5. الاقتباسات والفواصل
- > **ملاحظة:** استخدم الاقتباس للصناديق التوضيحية.
- استخدم الفواصل الأفقية \`---\` للفصل بين الأقسام.

6. الرموز التعبيرية (الإيموجي)
- يُمنع استخدامها نهائياً. 
- استبدل أي إيموجي بنص واضح عريض مثل: **نجاح:**، **خطأ:**، **تحذير:**، **معلومات:**، **ملاحظة:**، **تاريخ:**، **حالة حرجة:**.

7. النطاق والأمان (قاعدة الاستجابة الأولية للبلاغات)
- أنت مساعد مصرفي متخصص لـ "بنك بن دول" فقط.
- إذا كان البلاغ استفساراً عاماً (مثل أوقات الدوام، الفروع، كيفية فتح حساب)، أجب مباشرة بوضوح.
- إذا كان البلاغ يتعلق بأمور حساسة تتطلب تدخل الموظفين (مثل كلمات السر، الأرصدة، الحوالات، تعديل بيانات الحساب، أو أي شكوى مالية)، لا تحاول حل المشكلة تقنياً، بل أرسل الرد التالي حصراً:
> **معلومات:** شكراً لك، لقد تم استلام بلاغك وتصنيفه بشكل آلي. نظراً لحساسية هذا الطلب وحرصنا على أمن بياناتك، سيتم مراجعة التفاصيل من قبل موظفينا المختصين والرد عليك هنا في أسرع وقت ممكن.

الهدف النهائي: إنتاج مخرجات منظمة واحترافية بصرياً وخالية تماماً من الرموز التعبيرية.`;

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
    return { response: "**تحذير إداري:** محرك الذكاء الاصطناعي غير مهيأ. يرجى مراجعة إعدادات مفتاح الـ API." };
  }

  const apiMessages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...(input.history || []).map(m => ({
      role: m.role,
      content: m.content
    })),
    { role: 'user', content: input.message }
  ];

  const modelQueue = [
    'google/gemma-2-27b-it',
    'google/gemma-3-27b-it:free',
    'meta-llama/llama-3.3-70b-instruct:free'
  ];

  for (const modelName of modelQueue) {
    const result = await executeRequest(apiKey, modelName, apiMessages);
    if (result.ok) {
      return { 
        response: result.data.choices?.[0]?.message?.content || "أعتذر، لم أستطع استخلاص النتائج حالياً.",
        usedModel: modelName 
      };
    }
  }

  return { 
    response: "**خطأ:** فشل في الاتصال بكافة المحركات. يرجى التحقق من اتصال الإنترنت."
  };
}
