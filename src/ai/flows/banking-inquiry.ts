'use server';
/**
 * @fileOverview محرك "وصال الذكي" للإجابة على استفسارات عملاء بنك بن دول.
 * يستخدم نموذج Gemma المطور عبر OpenRouter لضمان العمل والمجانية وتجاوز القيود الإقليمية.
 * تم التحديث لاستخدام مفتاح GEMINI_API_KEY الموفر من قبل المستخدم ونموذج gemma-2-27b-it.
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

// استخدام المفتاح الذي وفره المستخدم في ملف البيئة (sk-or-v1...)
const API_KEY = process.env.GEMINI_API_KEY;

export async function bankingInquiry(input: BankingInquiryInput): Promise<BankingInquiryOutput> {
  
  if (!API_KEY) {
    return { response: "يرجى إضافة GEMINI_API_KEY في إعدادات البيئة (Environment Variables) ليعمل محرك جيما الذكي." };
  } 

  try {
    // بناء الرسائل للسياق
    const apiMessages = [
      {
        role: 'system',
        content: `أنت "وصال الذكي"، المساعد الافتراضي الرسمي لبنك بن دول للصرافة الإسلامية في اليمن.
مهمتك هي مساعدة العملاء في استفساراتهم حول خدمات البنك (فتح حسابات، بطاقات، حوالات، بن دول باي).

## قواعد صارمة:
- لا تطلب أبداً أرقام بطاقات كاملة، أرقام سرية (PIN)، أو رموز تحقق (OTP).
- كن ودوداً، مهنياً، واستخدم لغة عربية بسيطة وسهلة.
- إذا لم تكن متأكداً من معلومة، وجه العميل لزيارة أقرب فرع أو الاتصال بمركز الخدمة.
- أنت مساعد للاستفسارات فقط ولا تملك صلاحية تنفيذ أي عمليات مالية حالياً.`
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

    // الاتصال بـ OpenRouter باستخدام الإعدادات المطلوبة من المستخدم
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemma-2-27b-it',
        messages: apiMessages,
        temperature: 0.1,
        max_tokens: 2000
      })
    });

    const data = await response.json();
    
    if (!response.ok) {
      console.error('OpenRouter Error:', data);
      throw new Error(data.error?.message || "فشل الاتصال بمحرك الذكاء الاصطناعي");
    }

    return {
      response: data.choices[0].message.content || "عذراً، لم أستطع فهم استفسارك بشكل صحيح. هل يمكنك إعادة صياغته؟"
    };

  } catch (error: any) {
    console.error('AI Banking Error (Gemma):', error);
    return { response: "عذراً، واجهت مشكلة تقنية بسيطة في الاتصال بمحرك جيما. يرجى التأكد من صحة المفتاح والمحاولة مرة أخرى." };
  }
}
