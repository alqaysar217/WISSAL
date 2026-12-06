'use server';
/**
 * @fileOverview محرك "وصال الذكي" - بنية Genkit 1.x الرسمية (Flow + Prompt).
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const BankingInquiryInputSchema = z.object({
  message: z.string(),
  history: z.array(z.object({
    role: z.enum(['user', 'model']),
    content: z.string()
  })).optional()
});

const BankingInquiryOutputSchema = z.object({
  response: z.string()
});

/**
 * تعريف الـ Prompt باستخدام Handlebars لضمان استقرار Gemma.
 */
const inquiryPrompt = ai.definePrompt({
  name: 'bankingInquiryPrompt',
  input: { schema: BankingInquiryInputSchema },
  output: { schema: BankingInquiryOutputSchema },
  prompt: `أنت "وصال الذكي"، المساعد الافتراضي الرسمي لبنك بن دول. 
مهمتك مساعدة العملاء في استفساراتهم البنكية العامة بمهنية وود.
أجب دائماً باللغة العربية بأسلوب واضح ومبسط ومختصر.

{{#if history}}
سجل المحادثة السابق:
{{#each history}}
- {{role}}: {{content}}
{{/each}}
{{/if}}

سؤال العميل الحالي: {{message}}`
});

/**
 * الدالة الرئيسية المستدعاة من الواجهات.
 */
export async function bankingInquiry(input: z.infer<typeof BankingInquiryInputSchema>) {
  try {
    // استدعاء الموديل مباشرة لضمان أقل قدر من التعقيد البرمجي
    const { output } = await inquiryPrompt(input);
    
    if (!output || !output.response) {
      throw new Error("الموديل لم يرجع أي إجابة نصية.");
    }

    return output;
  } catch (error: any) {
    console.error('AI Request Failed:', error);
    // إرجاع الخطأ التقني الصريح لصفحة الاختبار للتشخيص
    return { 
      response: `[خطأ تقني حقيقي للتشخيص]: ${error.message || 'فشل الاتصال بمحرك جيما'}` 
    };
  }
}
