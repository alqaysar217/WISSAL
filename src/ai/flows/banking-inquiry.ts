'use server';
/**
 * @fileOverview محرك "وصال الذكي" للإجابة على استفسارات عملاء بنك بن دول.
 * يستخدم نموذج Gemma المطور عبر OpenRouter لضمان العمل والمجانية وتجاوز القيود الإقليمية.
 * تم التحديث لاستخدام النسخة المجانية الحقيقية (google/gemma-2-9b-it:free) لتجنب أخطاء الرصيد.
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
    return { response: "خطأ: لم يتم العثور على المفتاح (GEMINI_API_KEY) في إعدادات النظام. يرجى إضافته ليعمل المحرك." };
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

    // الاتصال بـ OpenRouter باستخدام النموذج المجاني حصراً
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://wissal-bank.app',
        'X-Title': 'Wissal Bank Assistant'
      },
      body: JSON.stringify({
        model: 'google/gemma-2-9b-it:free', // استخدام النسخة المجانية لضمان عدم طلب رصيد
        messages: apiMessages,
        temperature: 0.1,
        max_tokens: 2000
      })
    });

    const data = await response.json();
    
    if (!response.ok) {
      console.error('OpenRouter Error:', data);
      const errorMsg = data.error?.message || "فشل الاتصال";
      
      // معالجة ذكية لرسالة الرصيد إذا ظهرت بالخطأ
      if (response.status === 402 || errorMsg.includes('credit') || errorMsg.includes('balance')) {
        return { response: "عذراً، محرك البحث المجاني يواجه ضغطاً حالياً. يرجى المحاولة بعد قليل." };
      }
      
      throw new Error(errorMsg);
    }

    if (!data.choices || data.choices.length === 0) {
      return { response: "عذراً، لم يقم المحرك بتوليد أي رد. يرجى المحاولة مرة أخرى." };
    }

    return {
      response: data.choices[0].message.content || "عذراً، لم أستطع فهم استفسارك بشكل صحيح. هل يمكنك إعادة صياغته؟"
    };

  } catch (error: any) {
    console.error('AI Banking Error (Gemma Free):', error);
    return { response: `عذراً، واجهت مشكلة تقنية بسيطة في الاتصال بمحرك جيما المجاني. يرجى المحاولة مرة أخرى.` };
  }
}