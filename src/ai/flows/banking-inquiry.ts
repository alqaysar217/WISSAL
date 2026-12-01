'use server';
/**
 * @fileOverview محرك "وصال الذكي" المطور بنظام كشف المزود التلقائي (Smart Provider Detection).
 * يدعم مفاتيح Google AI Studio (المجانية تماماً) ومفاتيح OpenRouter (بنظام التحويل التلقائي).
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

/**
 * الكشف التلقائي عن مزود الخدمة بناءً على صيغة المفتاح
 */
function detectProvider(apiKey: string) {
  if (apiKey.trim().startsWith('AIza')) {
    return 'google';
  }
  return 'openrouter';
}

/**
 * تنفيذ طلب API الفعلي لنموذج محدد ومزود محدد
 */
async function executeRequest(apiKey: string, modelName: string, messages: any[]) {
  const provider = detectProvider(apiKey);
  const isGoogle = provider === 'google';
  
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
    return { response: "⚠️ محرك الذكاء الاصطناعي غير مهيأ. يرجى مراجعة إعدادات مفتاح الـ API." };
  }

  const provider = detectProvider(apiKey);
  
  // إعداد الرسائل
  const apiMessages = [
    {
      role: 'system',
      content: `أنت "وصال الذكي"، المساعد الافتراضي الرسمي لـ "بنك بن دول". 
مهمتك مساعدة العملاء في استفساراتهم البنكية العامة بمهنية وود.
أجب دائماً باللغة العربية بأسلوب واضح ومبسط.`
    },
    ...(input.history || []).map(m => ({
      role: m.role,
      content: m.content
    })),
    {
      role: 'user',
      content: input.message
    }
  ];

  // إذا كان المفتاح من Google AI Studio، نستخدم النموذج الأصلي فوراً
  if (provider === 'google') {
    const result = await executeRequest(apiKey, 'gemma-2-27b-it', apiMessages);
    if (result.ok) {
      return { response: result.data.choices?.[0]?.message?.content || "أعتذر، لم أستطع استخلاص النتائج." };
    }
  }

  // إذا كان OpenRouter، نستخدم نظام التحويل التلقائي الذكي (Smart Fallback)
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
    console.warn(`Model ${modelName} failed on OpenRouter. Trying next...`);
  }

  return { 
    response: "<h3>❌ فشل في الاتصال</h3><p>عذراً، كافة المحركات المجانية مشغولة حالياً أو هناك مشكلة في الرصيد والمفتاح.</p>"
  };
}
