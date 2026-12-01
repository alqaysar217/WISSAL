'use server';
/**
 * @fileOverview محرك "وصال الذكي" للإجابة على استفسارات عملاء بنك بن دول.
 * يستخدم نسخة Gemma المجانية المضمونة عبر OpenRouter لتجاوز القيود الإقليمية وعدم الحاجة لرصيد.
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
});

export type BankingInquiryInput = z.infer<typeof BankingInquiryInputSchema>;
export type BankingInquiryOutput = z.infer<typeof BankingInquiryOutputSchema>;

export async function bankingInquiry(input: BankingInquiryInput): Promise<BankingInquiryOutput> {
  // قراءة المفتاح الذي وضعه المستخدم في ملف البيئة
  const API_KEY = process.env.GEMINI_API_KEY || process.env.OPENROUTER_API_KEY;
  
  if (!API_KEY) {
    return { response: "خطأ: لم يتم العثور على مفتاح API. يرجى التأكد من إضافة (GEMINI_API_KEY) في إعدادات النظام." };
  } 

  try {
    const apiMessages = [
      {
        role: 'system',
        content: `أنت "وصال الذكي"، المساعد الافتراضي الرسمي لبنك بن دول للصرافة الإسلامية.
مهمتك هي مساعدة العملاء في استفساراتهم حول خدمات البنك (فتح حسابات، بطاقات، حوالات، بن دول باي).

## قواعد صارمة:
- لا تطلب أرقام سرية (PIN) أو رموز تحقق (OTP).
- أجب بلغة عربية بسيطة وودودة جداً.
- استند دائماً إلى معلومات بنكية عامة وموثوقة.`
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

    // استخدام المعرف المجاني المضمون google/gemma-2-9b-it:free
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://wissal.bank', // اختياري لـ OpenRouter
        'X-Title': 'Wissal Bank Assistant'     // اختياري لـ OpenRouter
      },
      body: JSON.stringify({
        model: 'google/gemma-2-9b-it:free', // النسخة المجانية تماماً والمتاحة حالياً
        messages: apiMessages,
        temperature: 0.3, // درجة حرارة منخفضة لضمان دقة الإجابة البنكية
        max_tokens: 1000
      })
    });

    const data = await response.json();
    
    if (!response.ok) {
      console.error('OpenRouter Error Data:', data);
      const errorDetail = data.error?.message || "مشكلة في توفر النموذج المجاني حالياً";
      return { response: `عذراً، واجه المحرك مشكلة فنية: ${errorDetail}` };
    }

    if (!data.choices || data.choices.length === 0) {
      return { response: "عذراً، لم أستطع توليد رد حالياً. يرجى محاولة صياغة السؤال بشكل مختلف." };
    }

    return {
      response: data.choices[0].message.content || "عذراً، لم أفهم استفسارك بشكل دقيق."
    };

  } catch (error: any) {
    console.error('AI Connection Failure:', error);
    return { response: "عذراً، حدث خطأ في الاتصال بالخادم الذكي. يرجى التحقق من اتصال الإنترنت." };
  }
}
