import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

/**
 * محرك الذكاء الاصطناعي العالمي لنظام وصال.
 * تم ضبط الموديل على gemma2 مع تنظيف عدواني لمفتاح الـ API لضمان استقرار الاتصال.
 */
const getCleanKey = () => {
  const rawKey = process.env.GOOGLE_GENAI_API_KEY || 
                 process.env.GOOGLE_API_KEY || 
                 process.env.GEMINI_API_KEY || 
                 "";
  
  // تنظيف شامل: إزالة علامات التنصيص ('' "") والمسافات وأي فراغات مخفية
  return rawKey.replace(/['"\s\t\n\r]/g, '').trim();
};

const apiKey = getCleanKey();

export const ai = genkit({
  plugins: [
    googleAI({
      apiKey: apiKey
    })
  ],
  model: 'googleai/gemma2',
});

// متغير تشخيصي للتحقق من وجود المفتاح بعد التنظيف
export const hasValidKeyFormat = apiKey.length > 10;
