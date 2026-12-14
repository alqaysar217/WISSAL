import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

/**
 * جلب وتنظيف مفتاح الـ API بشكل عدواني جداً.
 */
const getCleanKey = () => {
  const rawKey = process.env.GOOGLE_GENAI_API_KEY || 
                 process.env.GOOGLE_API_KEY || 
                 process.env.GEMINI_API_KEY || 
                 "";
  
  return rawKey.replace(/['"\s\t\n\r]/g, '').trim();
};

const apiKey = getCleanKey();

export const ai = genkit({
  plugins: [
    googleAI({
      apiKey: apiKey
    })
  ],
  model: 'googleai/gemini-1.5-flash', // الترقية لنموذج جيميناي فلاش لضمان قراءة دقيقة للسياق
});

export const hasValidKeyFormat = apiKey.length > 10;
