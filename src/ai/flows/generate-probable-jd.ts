
'use server';

/**
 * @fileOverview Generates a probable job description based on a resume and a target company.
 *
 * - generateProbableJd - A function that generates a likely job description.
 * - GenerateProbableJdInput - The input type for the generateProbableJd function.
 * - GenerateProbableJdOutput - The return type for the generateProbableJd function.
 */

import {ai, geminiFlash} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateProbableJdInputSchema = z.object({
  resumeText: z.string().describe("The text content of the candidate's resume."),
  companyName: z.string().describe('The name of the target company.'),
});

export type GenerateProbableJdInput = z.infer<typeof GenerateProbableJdInputSchema>;

const GenerateProbableJdOutputSchema = z.object({
  jdText: z.string().describe('The generated probable job description text.'),
});

export type GenerateProbableJdOutput = z.infer<typeof GenerateProbableJdOutputSchema>;

export async function generateProbableJd(
  input: GenerateProbableJdInput
): Promise<GenerateProbableJdOutput> {
  return generateProbableJdFlow(input);
}

const generateProbableJdPrompt = ai.definePrompt({
  name: 'generateProbableJdPrompt',
  input: {schema: GenerateProbableJdInputSchema},
  output: {schema: GenerateProbableJdOutputSchema},
  prompt: `You are an expert career analyst. Your task is to generate a probable job description for a candidate at a specific company, even if they haven't provided one.

Instructions:
1.  Analyze the provided resume to understand the candidate's most recent role, key skills, and overall seniority.
2.  Consider the target company's industry, typical roles, and recent hiring trends.
3.  Synthesize this information to create a realistic, representative job description for a role the candidate would likely apply for at the target company.
4.  The job description should be well-structured, including sections for Responsibilities, and Qualifications.
5.  Return only the job description text.

Resume Text:
{{{resumeText}}}

Target Company:
{{{companyName}}}
`,
});

const generateProbableJdFlow = ai.defineFlow(
  {
    name: 'generateProbableJdFlow',
    inputSchema: GenerateProbableJdInputSchema,
    outputSchema: GenerateProbableJdOutputSchema,
  },
  async input => {
    const llmResponse = await generateProbableJdPrompt(input, { model: geminiFlash });
    return llmResponse.output!;
  }
);
