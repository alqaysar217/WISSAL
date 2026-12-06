import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

export const ai = genkit({
  plugins: [googleAI()],
  model: 'googleai/gemma-2-9b-it', // تثبيت نموذج جيما كنموذج وحيد مستقر
});
