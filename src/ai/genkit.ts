import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

export const ai = genkit({
  plugins: [
    googleAI({
      // محاولة التقاط المفتاح من كافة المصادر المحتملة لضمان الاستقرار في Firebase Studio
      apiKey: process.env.GOOGLE_GENAI_API_KEY || process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY
    })
  ],
  model: 'googleai/gemma-2-9b-it',
});
