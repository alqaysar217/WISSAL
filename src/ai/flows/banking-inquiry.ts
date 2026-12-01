'use server';
/**
 * @fileOverview محرك "وصال الذكي" المطور للإجابة على استفسارات عملاء بنك بن دول.
 * يستخدم الـ Fetch المباشر لـ OpenRouter لضمان استقرار الاتصال.
 * تم التحويل للنموذج المجاني (free) لتجنب خطأ نقص الرصيد (Insufficient credits).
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
  // استخدام المفتاح الذي وضعه المستخدم (الأولوية لـ GEMINI_API_KEY)
  const apiKey = process.env.GEMINI_API_KEY || process.env.OPENROUTER_API_KEY;
  
  if (!apiKey) {
    return { response: "خطأ: لم يتم العثور على مفتاح API (GEMINI_API_KEY). يرجى التأكد من إضافته في إعدادات النظام." };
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
- استند دائماً إلى معلومات بنكية عامة وموثوقة.
- إذا لم تكن متأكداً من الإجابة، وجه العميل لزيارة أقرب فرع أو الاتصال بمركز الخدمة.`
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

    // استخدام النموذج المجاني (free) المضمون للعمل بدون رصيد
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://wissal.bank',
        'X-Title': 'Wissal Bank Assistant'
      },
      body: JSON.stringify({
        model: 'google/gemma-2-9b-it:free', 
        messages: apiMessages,
        temperature: 0.1, 
        max_tokens: 2000
      })
    });

    const data = await response.json();
    
    if (!response.ok) {
      console.error('OpenRouter Error:', data);
      const errorMsg = data.error?.message || "مشكلة في الاتصال بالمحرك حالياً";
      
      // توضيح للمستخدم في حال كان الخطأ متعلقاً بالرصيد رغم استخدام نموذج مجاني
      if (errorMsg.includes('credits')) {
        return { response: "عذراً، يبدو أن هناك قيوداً على حسابك في OpenRouter. يرجى التأكد من أن المفتاح صالح للنماذج المجانية." };
      }
      
      return { response: `عذراً، واجه المحرك مشكلة: ${errorMsg}` };
    }

    if (!data.choices || data.choices.length === 0) {
      return { response: "عذراً، لم أستطع توليد رد حالياً. يرجى المحاولة لاحقاً." };
    }

    return {
      response: data.choices[0].message.content || "عذراً، لم أفهم استفسارك بشكل دقيق."
    };

  } catch (error: any) {
    console.error('AI Connection Failure:', error);
    return { response: "عذراً، حدث خطأ فني في الاتصال بالخادم الذكي. يرجى التحقق من اتصال الإنترنت." };
  }
}
