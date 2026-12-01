'use server';
/**
 * @fileOverview محرك "وصال الذكي" المطور.
 * يعتمد على الهيكل البرمجي الناجح للمستخدم مع استخدام نموذج Llama 3.3 70B المجاني.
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
  rawError: z.any().optional().describe("الخطأ الخام في حال الفشل")
});

export type BankingInquiryInput = z.infer<typeof BankingInquiryInputSchema>;
export type BankingInquiryOutput = z.infer<typeof BankingInquiryOutputSchema>;

export async function bankingInquiry(input: BankingInquiryInput): Promise<BankingInquiryOutput> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.OPENROUTER_API_KEY;
  
  if (!apiKey) {
    return { response: "<h3>⚠️ تنبيه إداري</h3><p>محرك الذكاء الاصطناعي غير مهيأ. يرجى مراجعة إعدادات مفتاح الـ API.</p>" };
  }

  try {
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

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://wissal.bank',
        'X-Title': 'Wissal Bank'
      },
      body: JSON.stringify({
        model: 'meta-llama/llama-3.3-70b-instruct:free', // الخيار المجاني الأقوى حالياً
        messages: apiMessages,
        temperature: 0.1,
        max_tokens: 2000
      })
    });

    const data = await response.json();
    
    if (!response.ok) {
      const errorMsg = data.error?.message || "فشل الاتصال بمزود الخدمة";
      return { 
        response: `عذراً، واجه المحرك مشكلة تقنية من OpenRouter: ${errorMsg}`,
        rawError: data
      };
    }

    const aiResponse = data.choices?.[0]?.message?.content || "أعتذر، لم أستطع استخلاص النتائج حالياً.";
    return { response: aiResponse };

  } catch (error: any) {
    console.error('AI Connection Failure:', error);
    return { response: "<h3>❌ خطأ فني</h3><p>حدث فشل في الاتصال بمحرك التحليل. يرجى التحقق من الشبكة.</p>" };
  }
}
