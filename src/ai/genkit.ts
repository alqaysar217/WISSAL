import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

// محاولة جلب المفتاح من كافة المسميات الممكنة في بيئة Firebase Studio
const apiKey = process.env.GOOGLE_GENAI_API_KEY || process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY;

export const ai = genkit({
  plugins: [
    googleAI({
      apiKey: apiKey
    })
  ],
  model: 'googleai/gemma-2-9b-it',
});