
'use server';

/**
 * @fileOverview Generates a "Company Secrets" cheat sheet with likely interview questions.
 *
 * - generateCompanySecrets - A function that generates company-specific interview questions.
 * - GenerateCompanySecretsInput - The input type for the generateCompanySecrets function.
 * - GenerateCompanySecretsOutput - The return type for the generateCompanySecrets function.
 */

import {ai, geminiFlash} from '@/ai/genkit';
import {z} from 'genkit';
import { createLogger } from '@/lib/logger';

const logger = createLogger("COMPANY_SECRETS_GENERATOR");

const GenerateCompanySecretsInputSchema = z.object({
  companyName: z.string().describe('The name of the target company.'),
  jdText: z.string().describe('The job description text for the target role.'),
});

export type GenerateCompanySecretsInput = z.infer<typeof GenerateCompanySecretsInputSchema>;

const GenerateCompanySecretsOutputSchema = z.object({
  questions: z.array(z.string()).describe('A list of 5 likely interview questions for the role at the specified company.'),
});

export type GenerateCompanySecretsOutput = z.infer<typeof GenerateCompanySecretsOutputSchema>;

export async function generateCompanySecrets(
  input: GenerateCompanySecretsInput
): Promise<GenerateCompanySecretsOutput> {
  logger.start("generateCompanySecrets", { 
    companyName: input.companyName,
    jdTextLength: input.jdText.length 
  });
  
  const result = await generateCompanySecretsFlow(input);
  
  // Log all generated questions
  logger.info("═══════════════════════════════════════════════════════════", "");
  logger.info("🔐 COMPANY SECRETS CHEAT SHEET GENERATED", "");
  logger.info("═══════════════════════════════════════════════════════════", "");
  logger.success("📋 Questions Generated", `${result.questions.length} interview questions for ${input.companyName}`);
  logger.info("💡 Top Interview Questions:", "");
  
  result.questions.forEach((question, index) => {
    logger.info(`   Q${index + 1}`, question);
  });
  
  logger.info("═══════════════════════════════════════════════════════════", "");
  logger.end("generateCompanySecrets", { 
    questionsCount: result.questions.length,
    companyName: input.companyName
  });
  
  return result;
}

const generateCompanySecretsPrompt = ai.definePrompt({
  name: 'generateCompanySecretsPrompt',
  input: {schema: GenerateCompanySecretsInputSchema},
  output: {schema: GenerateCompanySecretsOutputSchema},
  prompt: `You are an AI assistant with deep knowledge of corporate interview practices. Based on the provided company name and job description, generate 5 highly specific and likely interview questions that a candidate might face.

Pretend you have access to a database of interview experiences for this company.

Company: {{{companyName}}}
Job Description: {{{jdText}}}

Your task is to generate 5 questions that someone interviewing for this specific role at this specific company was likely asked in the last month. Frame the output as if you are revealing insider information.
`,
});

const generateCompanySecretsFlow = ai.defineFlow(
  {
    name: 'generateCompanySecretsFlow',
    inputSchema: GenerateCompanySecretsInputSchema,
    outputSchema: GenerateCompanySecretsOutputSchema,
  },
  async input => {
    const llmResponse = await generateCompanySecretsPrompt(input, { model: geminiFlash });
    return llmResponse.output!;
  }
);
