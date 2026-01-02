
'use server';

/**
 * @fileOverview Identifies skill gaps or major mismatches between a resume and a job description and suggests actions.
 *
 * - identifySkillGapsAndSuggestActions - A function that identifies skill gaps and suggests actions.
 * - IdentifySkillGapsAndSuggestActionsInput - The input type for the identifySkillGapsAndSuggestActions function.
 * - IdentifySkillGapsAndSuggestActionsOutput - The return type for the identifySkillGapsAndSuggestActions function.
 */

import {ai, geminiFlash} from '@/ai/genkit';
import {z} from 'genkit';
import { createLogger } from '@/lib/logger';

const logger = createLogger("SKILL_GAPS_ANALYZER");

const IdentifySkillGapsAndSuggestActionsInputSchema = z.object({
  resumeText: z.string().describe('The text content of the resume.'),
  jdText: z.string().describe('The text content of the job description.'),
  similarityScore: z
    .number()
    .describe(
      'The semantic similarity score between the resume and the job description.'
    ),
  seniorityReasoning: z.string().describe('The reasoning provided for the seniority match score.')
});

export type IdentifySkillGapsAndSuggestActionsInput = z.infer<
  typeof IdentifySkillGapsAndSuggestActionsInputSchema
>;

const IdentifySkillGapsAndSuggestActionsOutputSchema = z.object({
  criticalGaps: z.array(z.string()).describe("A list of 1-3 critical gaps or mismatches that will likely cause the resume to be rejected. This can include missing skills or being overqualified."),
  missingCompetency: z.string().describe('The single most important missing competency or mismatch reason.'),
  bridgeAction: z
    .object({
      quickFix: z
        .string()
        .describe(
          'A "Quick Fix" action to bridge the skill gap (e.g., a specific article).'
        ),
      longTermGoal: z
        .string()
        .describe(
          'A "Long-term Goal" action to bridge the skill gap (e.g., a certified course).'
        ),
    })
    .describe('Tiered bridge actions.'),
  keywordSuggestions: z
    .array(z.string())
    .describe(
      'A list of specific missing keywords to add to the resume for ATS performance.'
    ),
  warmupQuestions: z
    .array(z.string())
    .describe(
      '2-3 specific warm-up questions for a mock interview based on the identified gaps.'
    ),
});

export type IdentifySkillGapsAndSuggestActionsOutput = z.infer<
  typeof IdentifySkillGapsAndSuggestActionsOutputSchema
>;

export async function identifySkillGapsAndSuggestActions(
  input: IdentifySkillGapsAndSuggestActionsInput
): Promise<IdentifySkillGapsAndSuggestActionsOutput> {
  logger.start("identifySkillGapsAndSuggestActions", {
    similarityScore: input.similarityScore,
    hasSeniorityReasoning: !!input.seniorityReasoning
  });
  
  const result = await identifySkillGapsAndSuggestActionsFlow(input);
  
  // Log critical gaps (red flags) in detail
  logger.info("═══════════════════════════════════════════════════════════", "");
  logger.info("🚩 RED FLAG REPORT - CRITICAL GAPS IDENTIFIED", "");
  logger.info("═══════════════════════════════════════════════════════════", "");
  logger.warning("⚠️  Total Critical Gaps Found", `${result.criticalGaps.length} critical gap(s) that will likely get resume rejected`);
  
  result.criticalGaps.forEach((gap, index) => {
    logger.error(`🚨 Red Flag #${index + 1}`, gap);
  });
  
  logger.info("═══════════════════════════════════════════════════════════", "");
  logger.step("Missing Competency", result.missingCompetency);
  logger.step("Quick Fix Action", result.bridgeAction.quickFix);
  logger.step("Long-term Goal", result.bridgeAction.longTermGoal);
  
  if (result.keywordSuggestions && result.keywordSuggestions.length > 0) {
    logger.step("Keyword Suggestions", result.keywordSuggestions.join(", "));
  }
  
  if (result.warmupQuestions && result.warmupQuestions.length > 0) {
    logger.step("Warmup Questions", `${result.warmupQuestions.length} question(s) generated`);
    result.warmupQuestions.forEach((question, index) => {
      logger.info(`   Q${index + 1}`, question);
    });
  }
  
  logger.end("identifySkillGapsAndSuggestActions", {
    criticalGapsCount: result.criticalGaps.length,
    missingCompetency: result.missingCompetency
  });
  
  return result;
}

const identifySkillGapsAndSuggestActionsPrompt = ai.definePrompt({
  name: 'identifySkillGapsAndSuggestActionsPrompt',
  input: {schema: IdentifySkillGapsAndSuggestActionsInputSchema},
  output: {schema: IdentifySkillGapsAndSuggestActionsOutputSchema},
  prompt: `You are a career coach helping candidates. Analyze the resume, job description, and a pre-calculated seniority reasoning.

  Seniority Reasoning: {{{seniorityReasoning}}}

  Based on all inputs, identify critical issues.
  1.  Generate a list of 1-3 "criticalGaps". These are the biggest red flags. This MUST include if the candidate is overqualified (based on the seniority reasoning). It can also include missing keywords or skills.
  2.  Identify the single most important "missingCompetency". This could be a skill gap or the fact the candidate is overqualified.
  3.  If the main issue is a skill gap (not being overqualified), suggest "bridgeActions" (Quick Fix and Long-term Goal). If they are overqualified, make the actions about finding senior roles.
  4.  Provide a list of "keywordSuggestions" to improve ATS score if applicable.
  5.  Provide 2-3 "warmupQuestions" for a mock interview based on the primary gap.

  Resume:
  {{resumeText}}

  Job Description:
  {{jdText}}`,
});

const identifySkillGapsAndSuggestActionsFlow = ai.defineFlow(
  {
    name: 'identifySkillGapsAndSuggestActionsFlow',
    inputSchema: IdentifySkillGapsAndSuggestActionsInputSchema,
    outputSchema: IdentifySkillGapsAndSuggestActionsOutputSchema,
  },
  async input => {
    const llmResponse = await identifySkillGapsAndSuggestActionsPrompt(input, { model: geminiFlash });
    return llmResponse.output!;
  }
);
