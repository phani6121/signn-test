
'use server';
/**
 * @fileOverview Parses a resume PDF, extracts key skills, and converts them into structured JSON.
 *
 * - parseResumeAndExtractSkills - A function that handles the resume parsing and skill extraction process.
 * - ParseResumeAndExtractSkillsInput - The input type for the parseResumeAndextractSkills function.
 * - ParseResumeAndExtractSkillsOutput - The return type for the parseResumeAndExtractSkills function.
 */

import {ai, geminiFlash} from '@/ai/genkit';
import {z} from 'genkit';

const ParseResumeAndExtractSkillsInputSchema = z.object({
  resumeDataUri: z
    .string()
    .describe(
      "A resume in PDF format, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ParseResumeAndExtractSkillsInput = z.infer<typeof ParseResumeAndExtractSkillsInputSchema>;

const ParseResumeAndExtractSkillsOutputSchema = z.object({
  skills: z.array(z.string()).describe('An array of skills extracted from the resume.'),
  resumeText: z.string().describe('The full text of the resume.'),
});
export type ParseResumeAndExtractSkillsOutput = z.infer<typeof ParseResumeAndExtractSkillsOutputSchema>;

export async function parseResumeAndExtractSkills(
  input: ParseResumeAndExtractSkillsInput
): Promise<ParseResumeAndExtractSkillsOutput> {
  return parseResumeAndExtractSkillsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'parseResumeAndExtractSkillsPrompt',
  input: {schema: ParseResumeAndExtractSkillsInputSchema},
  output: {schema: ParseResumeAndExtractSkillsOutputSchema},
  prompt: `You are an expert resume parser. Extract the key skills from the resume, as well as the full text of the resume. Return a JSON object with 'skills' as an array of strings and 'resumeText' as a string.

Resume: {{media url=resumeDataUri}}`,
});

const parseResumeAndExtractSkillsFlow = ai.defineFlow(
  {
    name: 'parseResumeAndExtractSkillsFlow',
    inputSchema: ParseResumeAndExtractSkillsInputSchema,
    outputSchema: ParseResumeAndExtractSkillsOutputSchema,
  },
  async input => {
    const llmResponse = await prompt(input, { model: geminiFlash });
    return llmResponse.output!;
  }
);
