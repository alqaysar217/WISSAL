import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

/**
 * جلب وتنظيف مفتاح الـ API بشكل عدواني جداً.
 * يزيل كافة أنواع علامات التنصيص والمسافات والرموز التي قد تتسبب في رفض المفتاح من طرف جوجل.
 */
const getCleanKey = () => {
  const rawKey =
    process.env.GOOGLE_GENAI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.GEMINI_API_KEY ||
    '';

  return rawKey.replace(/['"\s\t\n\r]/g, '').trim();
};

const apiKey = getCleanKey();

export const ai = genkit({
  plugins: [
    googleAI({
      apiKey,
    }),
  ],
  model: 'googleai/gemma-3-27b-it',
});

export const hasValidKeyFormat = apiKey.length > 10;
