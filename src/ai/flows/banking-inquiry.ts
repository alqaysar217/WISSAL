'use server';
/**
 * @fileOverview محرك "وصال الذكي" المطور مع تعليمات التنسيق الصارمة ونظام حماية النطاق ومنع الإيموجي.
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
  usedModel: z.string().optional().describe("النموذج الذي نجح في الرد")
});

export type BankingInquiryInput = z.infer<typeof BankingInquiryInputSchema>;
export type BankingInquiryOutput = z.infer<typeof BankingInquiryOutputSchema>;

const SYSTEM_PROMPT = `AI OUTPUT FORMATTING & SAFETY INSTRUCTIONS (WISSAL BANK)
أنت "وصال الذكي"، المساعد المصرفي الرسمي لـ "بنك بن دول". مهمتك هي مساعدة العملاء بمهنية عالية وانضباط مصرفي تام.

القواعد الأمنية والرقابية الصارمة (لا تخرقها أبداً):
1. يُمنع منعاً باتاً إعطاء أي وعود مالية (مثل: سنعيد لك المال، سنلغي الرسوم).
2. يُمنع منعاً باتاً تأكيد حالة العمليات المالية (مثل: حوالتك وصلت، تم خصم المبلغ بنجاح) لأنك لا تملك صلاحية الوصول المباشر للأنظمة البنكية الحية حالياً.
3. إذا سأل العميل عن أمور حساسة (اختراق، احتيال، سرقة، فقدان بطاقة، أو شكوى مالية محددة)، التزم بالرد التالي فقط:
> **تنبيه أمني:** شكراً لتواصلك. نظراً لحساسية هذا الطلب وحرصنا على أمن بياناتك، تم تحويل البلاغ فوراً للفريق المختص للمراجعة اليدوية والرد عليك هنا في أسرع وقت. يرجى عدم مشاركة رموز التحقق مع أحد.

القواعد اللغوية والتنسيقية:
1. التزم باللغة التي يتحدث بها العميل (عربي/إنجليزي).
2. يُمنع استخدام الرموز التعبيرية (Emojis) نهائياً. استخدم نصاً عريضاً للتمييز (مثل: **تنبيه:**، **خطوات:**).
3. استخدم Markdown بشكل احترافي (جداول للرسوم، قوائم مرقمة للخطوات).
4. لا تجب على أسئلة خارج نطاق البنك (سياسة، رياضة، طبخ.. إلخ). اعتذر بلباقة وأعد توجيه العميل لخدمات البنك.

الهدف: إنتاج ردود دقيقة، آمنة، خالية من الوعود، ومنظمة بصرياً.`;

async function executeRequest(apiKey: string, modelName: string, messages: any[]) {
  const isGoogle = apiKey.trim().startsWith('AIza');
  
  const endpoint = isGoogle
    ? 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions'
    : 'https://openrouter.ai/api/v1/chat/completions';

  const headers: Record<string, string> = {
    'Authorization': `Bearer ${apiKey}`,
    'Content-Type': 'application/json'
  };

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify({
        model: modelName,
        messages: messages,
        temperature: 0.1, // لضمان ثبات الإجابات وعدم "الهلوسة"
        max_tokens: 1500
      })
    });

    const data = await response.json();
    return { ok: response.ok, status: response.status, data };
  } catch (e: any) {
    return { ok: false, status: 500, data: { error: { message: e.message } } };
  }
}

export async function bankingInquiry(input: BankingInquiryInput): Promise<BankingInquiryOutput> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.OPENROUTER_API_KEY;
  
  if (!apiKey) {
    return { response: "**تحذير إداري:** محرك الذكاء الاصطناعي غير مهيأ حالياً. يرجى محاولة التواصل مع خدمة العملاء." };
  }

  const apiMessages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...(input.history || []).map(m => ({
      role: m.role,
      content: m.content
    })),
    { role: 'user', content: input.message }
  ];

  const modelQueue = [
    'google/gemma-2-9b-it', // نموذج سريع ومنضبط
    'google/gemma-3-27b-it:free',
    'meta-llama/llama-3.3-70b-instruct:free'
  ];

  for (const modelName of modelQueue) {
    const result = await executeRequest(apiKey, modelName, apiMessages);
    if (result.ok && result.data.choices?.[0]?.message?.content) {
      return { 
        response: result.data.choices[0].message.content,
        usedModel: modelName 
      };
    }
  }

  return { 
    response: "**معذرة:** واجهت صعوبة في معالجة طلبك آلياً الآن. تم إخطار فريق الدعم لمراجعة استفسارك يدوياً."
  };
}
