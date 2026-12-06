import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

/**
 * جلب وتنظيف مفتاح الـ API من متغيرات البيئة بشكل عدواني.
 * يقوم هذا المنطق بإزالة أي علامات تنصيص (مفردة أو مزدوجة) أو مسافات 
 * قد تسبب خطأ [400 Bad Request] API key not valid.
 */
const getCleanKey = () => {
  const rawKey = process.env.GOOGLE_GENAI_API_KEY || 
                 process.env.GOOGLE_API_KEY || 
                 process.env.GEMINI_API_KEY || 
                 "";
  
  // إزالة علامات التنصيص والمساحات الفارغة تماماً
  return rawKey.replace(/['"\s]/g, '').trim();
};

const apiKey = getCleanKey();

export const ai = genkit({
  plugins: [
    googleAI({
      apiKey: apiKey
    })
  ],
  model: 'googleai/gemma-2-9b-it',
});