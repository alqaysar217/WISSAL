import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

/**
 * محرك الذكاء الاصطناعي العالمي لنظام وصال.
 * تم تحصين جلب المفتاح لضمان العمل في كافة البيئات.
 */
const getApiKey = () => {
  const key = process.env.GOOGLE_GENAI_API_KEY || 
              process.env.GOOGLE_API_KEY || 
              process.env.GEMINI_API_KEY || 
              "";
  return key.replace(/['"\s\t\n\r]/g, '').trim();
};

const apiKey = getApiKey();

export const ai = genkit({
  plugins: [
    googleAI({
      apiKey: apiKey
    })
  ],
  model: 'googleai/gemini-1.5-flash',
});

// التحقق من صحة المفتاح برمجياً لتجنب الانهيار الصامت
export const isAiReady = apiKey.length > 10;
