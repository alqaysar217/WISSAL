'use server';
/**
 * @fileOverview محرك "وصال الذكي" للإجابة على استفسارات عملاء بنك بن دول.
 * يستخدم نموذج Gemma عبر OpenRouter لضمان العمل وتجاوز القيود الإقليمية.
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
  const API_KEY = process.env.GEMINI_API_KEY;
  
  if (!API_KEY) {
    return { response: "خطأ: لم يتم العثور على المفتاح (GEMINI_API_KEY) في إعدادات النظام." };
  } 

  try {
    const apiMessages = [
      {
        role: 'system',
        content: `أنت "وصال الذكي"، المساعد الافتراضي الرسمي لبنك بن دول للصرافة الإسلامية.
مهمتك هي مساعدة العملاء في استفساراتهم حول خدمات البنك (فتح حسابات، بطاقات، حوالات، بن دول باي).

## قواعد صارمة:
- لا تطلب أرقام سرية (PIN) أو رموز تحقق (OTP).
- أجب بلغة عربية بسيطة وودودة.
- أنت مساعد للاستفسارات فقط حالياً.`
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

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://wissal.bank',
        'X-Title': 'Wissal Bank Assistant'
      },
      body: JSON.stringify({
        model: 'google/gemma-2-9b-it', // تم استخدام النسخة المستقرة بدلاً من :free لإصلاح مشكلة عدم التوفر
        messages: apiMessages,
        temperature: 0.1,
        max_tokens: 1000
      })
    });

    const data = await response.json();
    
    if (!response.ok) {
      console.error('OpenRouter Error:', data);
      const errorDetail = data.error?.message || "خطأ غير معروف في الخادم";
      return { response: `عذراً، واجه المحرك مشكلة: ${errorDetail}` };
    }

    if (!data.choices || data.choices.length === 0) {
      return { response: "عذراً، لم أستطع توليد رد حالياً. يرجى إعادة صياغة سؤالك." };
    }

    return {
      response: data.choices[0].message.content || "عذراً، لم أفهم استفسارك بشكل صحيح."
    };

  } catch (error: any) {
    console.error('AI Connection Error:', error);
    return { response: "عذراً، حدث خطأ في الاتصال بالخادم الذكي. يرجى التأكد من اتصال الإنترنت." };
  }
}
