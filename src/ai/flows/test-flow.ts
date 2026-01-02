
'use server';
/**
 * @fileOverview A simple flow to test the model and API call.
 *
 * - testModel - A function that takes a string and returns a model-generated response.
 */

import {ai, geminiFlash} from '@/ai/genkit';
import {z} from 'genkit';

export async function testModel(subject: string): Promise<string> {
  const llmResponse = await ai.generate({
    model: geminiFlash,
    prompt: `Tell me a fun fact about ${subject}.`,
  });
  return llmResponse.text;
}
