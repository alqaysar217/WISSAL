'use server';
/**
 * @fileOverview محرك "وصال الذكي" المطور بنظام التحويل التلقائي (Smart Fallback).
 * يعتمد على الهيكل البرمجي الناجح للمستخدم لضمان تخطي أخطاء الرصيد والازدحام في OpenRouter.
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
  rawError: z.any().optional().describe("الخطأ الخام في حال الفشل النهائي"),
  usedModel: z.string().optional().describe("النموذج الذي نجح في الرد")
});

export type BankingInquiryInput = z.infer<typeof BankingInquiryInputSchema>;
export type BankingInquiryOutput = z.infer<typeof BankingInquiryOutputSchema>;

/**
 * دالة تنفيذ طلب API لنموذج محدد
 */
async function executeRequest(apiKey: string, modelName: string, messages: any[]) {
  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://wissal.bank',
        'X-Title': 'Wissal Bank'
      },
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
    return { response: "<h3>⚠️ تنبيه إداري</h3><p>محرك الذكاء الاصطناعي غير مهيأ. يرجى مراجعة إعدادات مفتاح الـ API.</p>" };
  }

  // طابور النماذج المجانية (التحويل التلقائي)
  const modelQueue = [
    'google/gemma-3-27b-it:free',
    'google/gemma-2-9b-it:free',
    'meta-llama/llama-3.3-70b-instruct:free',
    'openrouter/free'
  ];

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

  let lastError = null;

  // محاولة التنقل بين النماذج حتى ينجح واحد منها
  for (const modelName of modelQueue) {
    const result = await executeRequest(apiKey, modelName, apiMessages);

    if (result.ok) {
      const aiResponse = result.data.choices?.[0]?.message?.content || "أعتذر، لم أستطع استخلاص النتائج حالياً.";
      return { 
        response: aiResponse,
        usedModel: modelName 
      };
    }

    // تسجيل الخطأ للمحاولة التالية أو للعرض النهائي
    lastError = result.data;
    const errorMsg = result.data?.error?.message || "";
    
    // إذا كان الخطأ ليس له علاقة بالرصيد أو توفر الموديل، قد لا يفيد التبديل ولكننا سنستمر في الطابور للأمان
    console.warn(`Model ${modelName} failed: ${errorMsg}. Trying next...`);
  }

  // إذا فشلت كافة المحاولات في الطابور
  return { 
    response: "<h3>❌ فشل في الاتصال</h3><p>عذراً، كافة المحركات المجانية مشغولة حالياً أو هناك مشكلة في الرصيد والمفتاح.</p>",
    rawError: lastError
  };
}
