import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

/**
 * جلب وتنظيف مفتاح الـ API بشكل عدواني جداً لضمان القبول.
 * يزيل كافة أنواع علامات التنصيص والمسافات والرموز التي قد تتسبب في رفض المفتاح.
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
  model: 'googleai/gemma2', // المعرف المستقر لنموذج جيما 2 في Genkit 1.x
});

// متغير تشخيصي للتحقق من وجود المفتاح بعد التنظيف
export const hasValidKeyFormat = apiKey.length > 10;
