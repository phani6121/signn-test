
'use server';

/**
 * @fileOverview A flow that calculates a readiness score based on a resume and a job description.
 *
 * - calculateReadinessScore - A function that calculates the readiness-score.
 * - CalculateReadinessScoreInput - The input type for the calculateReadinessScore function.
 * - CalculateReadinessScoreOutput - The return type for the calculateReadinessScore function.
 */

import {ai} from '@/ai/genkit';
import { geminiFlash } from '@/ai/genkit';
import {z} from 'genkit';
import { createLogger } from '@/lib/logger';

const logger = createLogger("READINESS_SCORE_CALCULATOR");

const CalculateReadinessScoreInputSchema = z.object({
  resumeText: z.string().describe('The text of the resume.'),
  jdText: z.string().describe('The job description text.'),
});
export type CalculateReadinessScoreInput = z.infer<
  typeof CalculateReadinessScoreInputSchema
>;

const CalculateReadinessScoreOutputSchema = z.object({
  coreTechMatch: z
    .number()
    .describe('The core technology match score (0-1).'),
  ecosystemToolMatch: z
    .number()
    .describe('The ecosystem and tool match score (0-1).'),
  seniorityDomainMatch: z
    .number()
    .describe('The seniority and domain match score (0-1).'),
  overallReadinessScore: z
    .number()
    .describe('The overall readiness score (0-1).'),
  seniorityReasoning: z.string().describe('The reasoning for the seniority and domain match score.'),
});
export type CalculateReadinessScoreOutput = z.infer<
  typeof CalculateReadinessScoreOutputSchema
>;

export async function calculateReadinessScore(
  input: CalculateReadinessScoreInput
): Promise<CalculateReadinessScoreOutput> {
  logger.start("calculateReadinessScore", { 
    resumeTextLength: input.resumeText.length,
    jdTextLength: input.jdText.length 
  });
  
  const result = await calculateReadinessScoreFlow(input);
  
  // Log all match scores in percentage format
  logger.success("Core Tech Match Calculated", 
    `${(result.coreTechMatch * 100).toFixed(1)}% - Vector distance of skills`
  );
  logger.success("Ecosystem/Tool Match Calculated", 
    `${(result.ecosystemToolMatch * 100).toFixed(1)}% - Synonym mapping of tools`
  );
  logger.success("Seniority/Domain Match Calculated", 
    `${(result.seniorityDomainMatch * 100).toFixed(1)}% - ${result.seniorityReasoning.substring(0, 100)}...`
  );
  logger.success("Overall Readiness Score Calculated", 
    `${(result.overallReadinessScore * 100).toFixed(1)}%`
  );
  
  logger.step("Match Scores Summary", {
    coreTechMatch: `${(result.coreTechMatch * 100).toFixed(1)}%`,
    ecosystemToolMatch: `${(result.ecosystemToolMatch * 100).toFixed(1)}%`,
    seniorityDomainMatch: `${(result.seniorityDomainMatch * 100).toFixed(1)}%`,
    overallReadinessScore: `${(result.overallReadinessScore * 100).toFixed(1)}%`,
    seniorityReasoning: result.seniorityReasoning
  });
  
  logger.end("calculateReadinessScore", { 
    overallScore: `${(result.overallReadinessScore * 100).toFixed(1)}%` 
  });
  
  return result;
}

const calculateReadinessScorePrompt = ai.definePrompt({
  name: 'calculateReadinessScorePrompt',
  input: {schema: CalculateReadinessScoreInputSchema},
  output: {schema: CalculateReadinessScoreOutputSchema},
  prompt: `You are a highly skilled AI agent that can compare a resume and a job description to provide a score.

You will take in a resume and a job description and provide a readiness score based on these criteria:

Core Tech Match (50%): Vector distance of skills on the resume and job description.
Ecosystem/Tool Match (30%): Synonym mapping of tools and technologies.
Seniority/Domain Match (20%): LLM reasoning on the seniority and domain expertise. Critically, if the candidate is significantly more experienced than the role requires (e.g., 9 years of experience for a 1-year role), this should negatively impact the match score, as they are likely overqualified. Also provide the reasoning for this score.

Resume: {{{resumeText}}}
Job Description: {{{jdText}}}

Provide a JSON output with the scores for coreTechMatch, ecosystemToolMatch, seniorityDomainMatch, and overallReadinessScore (0-1), plus the seniorityReasoning.`,
});

const calculateReadinessScoreFlow = ai.defineFlow(
  {
    name: 'calculateReadinessScoreFlow',
    inputSchema: CalculateReadinessScoreInputSchema,
    outputSchema: CalculateReadinessScoreOutputSchema,
  },
  async input => {
    const llmResponse = await calculateReadinessScorePrompt(input, { model: geminiFlash });
    return llmResponse.output!;
  }
);
