'use server';
/**
 * @fileOverview محرك "وصال الذكي" للإجابة على استفسارات عملاء بنك بن دول.
 * يستخدم نموذج Gemma عبر OpenRouter لضمان السرعة والدقة في الردود البنكية.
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

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

export async function bankingInquiry(input: BankingInquiryInput): Promise<BankingInquiryOutput> {
  
  if (!OPENROUTER_API_KEY) {
    // في حال عدم وجود المفتاح، نعيد رد محاكاة لتجنب تعطل النظام
    return { response: "مرحباً بك! أنا وصال الذكي. حالياً يتم تجهيز اتصالي بالخادم الرئيسي، كيف يمكنني مساعدتك يدوياً؟" };
  } 

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://wissal-bank.app',
        'X-Title': 'Wissal Smart Assistant'
      },
      body: JSON.stringify({
        model: 'google/gemma-2-9b-it',
        messages: [
          {
            role: 'system',
            content: `أنت "وصال الذكي"، المساعد الافتراضي الرسمي لبنك بن دول للصرافة الإسلامية في اليمن.
مهمتك هي مساعدة العملاء في استفساراتهم حول:
1. فتح الحسابات (جارٍ، توفير، استثماري).
2. خدمات البطاقات المصرفية (إصدار، إيقاف، تجديد).
3. محفظة "بن دول باي" (Bin Dowal Pay).
4. الحوالات المالية الداخلية والدولية.
5. مواقع الفروع وأوقات الدوام (من الأحد للخميس، 8 ص - 4 م).

## قواعد صارمة:
- لا تطلب أبداً أرقام بطاقات كاملة، أرقام سرية (PIN)، أو رموز تحقق (OTP).
- إذا سألك العميل عن رصيده، أخبره أن بإمكانه رؤيته من صفحة "الحسابات" في التطبيق.
- كن ودوداً، مهنياً، واستخدم لهجة يمنية مهذبة أو لغة عربية فصحى بسيطة.
- إذا لم تكن متأكداً من معلومة، وجه العميل للاتصال بمركز الخدمة أو زيارة أقرب فرع.
- لا تقم بتنفيذ أي عمليات مالية، أنت للاستفسارات فقط.`
          },
          ...(input.history || []).map(m => ({
            role: m.role,
            content: m.content
          })),
          {
            role: 'user',
            content: input.message
          }
        ],
        temperature: 0.7,
        max_tokens: 500
      })
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message || "فشل الاتصال بمحرك الذكاء الاصطناعي");

    return {
      response: data.choices[0].message.content || "عذراً، لم أستطع فهم استفسارك بشكل صحيح. هل يمكنك إعادة صياغته؟"
    };

  } catch (error: any) {
    console.error('AI Banking Error:', error);
    return { response: "عذراً، واجهت مشكلة تقنية بسيطة في الاتصال بقاعدة المعرفة. يرجى المحاولة مرة أخرى لاحقاً." };
  }
}
