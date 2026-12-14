import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

/**
 * محرك الذكاء الاصطناعي العالمي لنظام وصال.
 * تم ضبط الموديل على gemma2 بناءً على طلب المستخدم لضمان التوافق مع البيئة.
 */
const apiKey = process.env.GOOGLE_GENAI_API_KEY || process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY || "";

export const ai = genkit({
  plugins: [
    googleAI({
      apiKey: apiKey.replace(/['"\s\t\n\r]/g, '').trim()
    })
  ],
  model: 'googleai/gemma2', // العودة لنموذج جيما كما طلبت
});
