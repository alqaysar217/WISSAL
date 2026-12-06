import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

/**
 * جلب وتنظيف مفتاح الـ API من متغيرات البيئة.
 * يقوم هذا المنطق بإزالة أي علامات تنصيص أو مسافات قد تسبب خطأ [400 Bad Request].
 */
const rawKey = process.env.GOOGLE_GENAI_API_KEY || process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY || "";
const cleanApiKey = rawKey.replace(/["']/g, "").trim();

export const ai = genkit({
  plugins: [
    googleAI({
      apiKey: cleanApiKey
    })
  ],
  model: 'googleai/gemma-2-9b-it',
});