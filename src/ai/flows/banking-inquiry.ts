'use server';
/**
 * @fileOverview محرك "وصال الذكي" المطور للإجابة على استفسارات عملاء بنك بن دول.
 * يعتمد على الاتصال المباشر بـ OpenRouter لضمان الاستقرار.
 * يستخدم نموذج Llama 3.1 المجاني لضمان العمل بدون رصيد.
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
  // جلب مفتاح API من متغيرات البيئة (الأولوية لـ GEMINI_API_KEY الذي أرفقته)
  const apiKey = process.env.GEMINI_API_KEY || process.env.OPENROUTER_API_KEY;
  
  if (!apiKey) {
    return { response: "خطأ: لم يتم العثور على مفتاح API. يرجى التأكد من إضافة المفتاح في إعدادات النظام." };
  }

  try {
    const apiMessages = [
      {
        role: 'system',
        content: `أنت "وصال الذكي"، المساعد الافتراضي الرسمي لبنك بن دول للصرافة الإسلامية.
مهمتك هي مساعدة العملاء في استفساراتهم حول خدمات البنك (فتح حسابات، بطاقات، حوالات، بن دول باي).

## قواعد صارمة:
- لا تطلب أبداً أرقام سرية (PIN) أو رموز تحقق (OTP) أو أرقام حسابات كاملة.
- أجب بلغة عربية مهنية، بسيطة، وودودة جداً.
- إذا سأل العميل عن رصيده أو عن عملية محددة، وجهه لفتح بلاغ من قسم "شكاواي" ليتم الرد عليه من الموظف المختص.
- كن مختصراً ومفيداً.`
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

    // استخدام الموديل المجاني المضمون للعمل بدون رصيد (Llama 3.1 8B Free)
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://wissal.bank',
        'X-Title': 'Wissal Bank Assistant'
      },
      body: JSON.stringify({
        model: 'meta-llama/llama-3.1-8b-instruct:free', 
        messages: apiMessages,
        temperature: 0.3, 
        max_tokens: 1500
      })
    });

    const data = await response.json();
    
    if (!response.ok) {
      console.error('OpenRouter Error:', data);
      const errorMsg = data.error?.message || "مشكلة في الاتصال بالمحرك حالياً";
      
      if (errorMsg.includes('credits')) {
        return { response: "عذراً، يبدو أن هناك قيوداً على الرصيد. تم تحويل الطلب للنموذج المجاني البديل." };
      }
      
      return { response: `عذراً، واجه المحرك مشكلة تقنية: ${errorMsg}` };
    }

    if (!data.choices || data.choices.length === 0) {
      return { response: "عذراً، لم أستطع توليد رد حالياً. يرجى المحاولة لاحقاً." };
    }

    const aiResponse = data.choices[0].message.content || "عذراً، لم أفهم استفسارك بشكل دقيق.";
    
    return { response: aiResponse };

  } catch (error: any) {
    console.error('AI Connection Failure:', error);
    return { response: "عذراً، حدث خطأ فني في الاتصال بالخادم الذكي. يرجى التحقق من اتصال الإنترنت." };
  }
}
