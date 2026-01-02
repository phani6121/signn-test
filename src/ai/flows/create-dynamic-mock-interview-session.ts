
'use server';
/**
 * @fileOverview Creates a dynamic mock interview session with tailored questions based on identified skill gaps.
 *
 * - createDynamicMockInterviewSession - A function that initializes a dynamic mock interview session.
 * - CreateDynamicMockInterviewSessionInput - The input type for the createDynamicMockInterviewSession function.
 * - CreateDynamicMockInterviewSessionOutput - The return type for the createDynamicMockInterviewSession function.
 */

import {ai, geminiFlash} from '@/ai/genkit';
import {z} from 'genkit';

const CreateDynamicMockInterviewSessionInputSchema = z.object({
  resumeId: z.string().describe('The ID of the resume document in Firestore.'),
  jdText: z.string().describe('The job description text.'),
  skillGaps: z.array(z.string()).describe('An array of identified skill gaps.'),
});
export type CreateDynamicMockInterviewSessionInput = z.infer<typeof CreateDynamicMockInterviewSessionInputSchema>;

const CreateDynamicMockInterviewSessionOutputSchema = z.object({
  sessionId: z.string().describe('The ID of the created chat session.'),
  initialMessage: z.string().describe('The initial greeting and first question from the AI interviewer.')
});
export type CreateDynamicMockInterviewSessionOutput = z.infer<typeof CreateDynamicMockInterviewSessionOutputSchema>;

export async function createDynamicMockInterviewSession(
  input: CreateDynamicMockInterviewSessionInput
): Promise<CreateDynamicMockInterviewSessionOutput> {
  return createDynamicMockInterviewSessionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'dynamicMockInterviewSessionPrompt',
  input: {schema: CreateDynamicMockInterviewSessionInputSchema},
  prompt: `You are an AI Interviewer conducting a mock interview.

The candidate has the following skill gaps that you should focus on during the interview:
{{#each skillGaps}}
- {{this}}
{{/each}}

Use the job description below to guide your questioning and evaluate the candidate:
{{jdText}}

Your goal is to assess the candidate's knowledge and experience in these areas and provide feedback.

Start the interview by introducing yourself and explaining the purpose of the mock interview. Then proceed with the first targeted question based on the identified skill gaps and the job description. The conversation should mimic a real interview, going into sufficient depth to accurately assess the candidates.

Make sure to only focus on one question at a time and wait for the user to respond.
`,
});

const createDynamicMockInterviewSessionFlow = ai.defineFlow(
  {
    name: 'createDynamicMockInterviewSessionFlow',
    inputSchema: CreateDynamicMockInterviewSessionInputSchema,
    outputSchema: CreateDynamicMockInterviewSessionOutputSchema,
  },
  async input => {
    const llmResponse = await prompt(input, { model: geminiFlash });
    
    // This is a placeholder for a real database-backed chat session.
    const sessionId = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

    return {
      sessionId: sessionId,
      initialMessage: llmResponse.text,
    };
  }
);
