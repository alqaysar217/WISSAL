import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

/**
 * محرك الذكاء الاصطناعي العالمي لنظام وصال.
 * تم تحصين جلب المفتاح لضمان العمل في كافة البيئات.
 */
const apiKey = process.env.GOOGLE_GENAI_API_KEY || process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY || "";

export const ai = genkit({
  plugins: [
    googleAI({
      apiKey: apiKey.replace(/['"\s\t\n\r]/g, '').trim()
    })
  ],
  model: 'googleai/gemini-1.5-flash',
});
