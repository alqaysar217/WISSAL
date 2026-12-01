'use server';
/**
 * @fileOverview محرك "وصال الذكي" المطور.
 * تم تحديثه ليتطابق تماماً مع الكود الناجح للمستخدم لضمان الاستقرار.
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
  // جلب المفتاح (الأولوية لـ GEMINI_API_KEY لأنه يحتوي على مفتاح OpenRouter الخاص بك)
  const apiKey = process.env.GEMINI_API_KEY || process.env.OPENROUTER_API_KEY;
  
  if (!apiKey) {
    return { response: "⚠️ خطأ: لم يتم العثور على مفتاح API في النظام. يرجى التأكد من إضافة GEMINI_API_KEY." };
  }

  try {
    const apiMessages = [
      {
        role: 'system',
        content: `أنت "وصال الذكي"، المساعد الافتراضي الرسمي لبنك بن دول. 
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

    // استخدام Fetch مباشر وتطابق تام مع الكود الناجح للمستخدم
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://wissal-bank.app',
        'X-Title': 'Wissal Bank Assistant'
      },
      body: JSON.stringify({
        model: 'google/gemma-2-27b-it', // الموديل المستخدم في كودك الناجح
        messages: apiMessages,
        temperature: 0.1, // نفس الإعدادات في كودك الناجح
        max_tokens: 2000
      })
    });

    const data = await response.json();
    
    if (!response.ok) {
      console.error('OpenRouter Error:', data);
      const errorMsg = data.error?.message || "فشل الاتصال بمزود الخدمة";
      return { response: `عذراً، واجه المحرك مشكلة تقنية: ${errorMsg}` };
    }

    const aiResponse = data.choices?.[0]?.message?.content || "أعتذر، لم أستطع استخلاص النتائج حالياً.";
    return { response: aiResponse };

  } catch (error: any) {
    console.error('AI Connection Failure:', error);
    return { response: "عذراً، حدث خطأ فني في الاتصال بالخادم. يرجى التحقق من جودة الإنترنت." };
  }
}
