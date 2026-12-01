'use server';
/**
 * @fileOverview محرك "وصال الذكي" للإجابة على استفسارات عملاء بنك بن دول.
 * يستخدم نموذج Gemma عبر OpenRouter لضمان العمل في كافة المناطق وتجاوز القيود الجغرافية.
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
    // في حال عدم وجود المفتاح، نعيد رد توضيحي بدلاً من تعطل التطبيق
    return { response: "يرجى إضافة OPENROUTER_API_KEY في إعدادات البيئة (Environment Variables) ليعمل محرك جيما الذكي." };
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
        // استخدام نموذج Gemma-2-9b-it المتاح مجاناً أو بتكلفة منخفضة ويدعم العربية بشكل جيد
        model: 'google/gemma-2-9b-it',
        messages: [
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
        ],
        temperature: 0.7,
        max_tokens: 500
      })
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message || "فشل الاتصال بمحرك الذكاء الاصطناعي عبر OpenRouter");

    return {
      response: data.choices[0].message.content || "عذراً، لم أستطع فهم استفسارك بشكل صحيح. هل يمكنك إعادة صياغته؟"
    };

  } catch (error: any) {
    console.error('AI Banking Error (Gemma):', error);
    return { response: "عذراً، واجهت مشكلة تقنية بسيطة في الاتصال بمحرك جيما. يرجى المحاولة مرة أخرى لاحقاً." };
  }
}
