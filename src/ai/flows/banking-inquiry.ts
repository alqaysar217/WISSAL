'use server';
/**
 * @fileOverview محرك "وصال الذكي" المطور.
 * تم ضبط الهيكل ليطابق تماماً الكود الناجح للمستخدم مع استخدام النموذج المجاني Gemma 9B.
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
  // جلب المفتاح من متغيرات البيئة
  const apiKey = process.env.GEMINI_API_KEY || process.env.OPENROUTER_API_KEY;
  
  if (!apiKey) {
    return { response: "<h3>⚠️ تنبيه إداري</h3><p>محرك الذكاء الاصطناعي غير مهيأ. يرجى مراجعة إعدادات مفتاح الـ API.</p>" };
  }

  try {
    const apiMessages = [
      {
        role: 'system',
        content: `أنت "وصال الذكي"، المساعد الافتراضي الرسمي لبنك بن دول. 
مهمتك مساعدة العملاء في استفساراتهم البنكية العامة بمهنية وود.
أجب دائماً باللغة العربية بأسلوب واضح ومبسط وتجنب التنسيقات المعقدة.`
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

    // استخدام fetch مباشر لضمان تخطي أي مشاكل في المكتبات
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://wissal.bank', // مطلوب للنماذج المجانية
        'X-Title': 'Wissal Bank'
      },
      body: JSON.stringify({
        model: 'google/gemma-2-9b-it:free', // النسخة المجانية المضمونة للعمل بدون رصيد
        messages: apiMessages,
        temperature: 0.1,
        max_tokens: 2000
      })
    });

    const data = await response.json();
    
    if (!response.ok) {
      console.error('OpenRouter Error:', data);
      const errorMsg = data.error?.message || "فشل الاتصال بمزود الخدمة";
      
      // معالجة خطأ الرصيد بشكل خاص
      if (errorMsg.includes('credits')) {
        return { response: "عذراً يا مدير، يظهر أن النموذج المختار يتطلب رصيداً. تم تحويلك للنموذج المجاني، يرجى المحاولة مرة أخرى." };
      }
      
      return { response: `عذراً، واجه المحرك مشكلة تقنية: ${errorMsg}` };
    }

    const aiResponse = data.choices?.[0]?.message?.content || "أعتذر، لم أستطع استخلاص النتائج حالياً.";
    return { response: aiResponse };

  } catch (error: any) {
    console.error('AI Connection Failure:', error);
    return { response: "<h3>❌ خطأ فني</h3><p>حدث فشل في الاتصال بمحرك التحليل. يرجى التحقق من الشبكة.</p>" };
  }
}
