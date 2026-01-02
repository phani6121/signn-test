
"use server";

import { redirect } from "next/navigation";
import {
  parseResumeAndExtractSkills,
  ParseResumeAndExtractSkillsOutput,
} from "@/ai/flows/parse-resume-and-extract-skills";
import {
  calculateReadinessScore,
  CalculateReadinessScoreOutput,
} from "@/ai/flows/calculate-readiness-score";
import {
  identifySkillGapsAndSuggestActions,
  IdentifySkillGapsAndSuggestActionsOutput,
} from "@/ai/flows/identify-skill-gaps-and-suggest-actions";
import { createDynamicMockInterviewSession } from "@/ai/flows/create-dynamic-mock-interview-session";
import { generateCompanySecrets, GenerateCompanySecretsOutput } from "@/ai/flows/generate-company-secrets";
import { generateProbableJd } from "@/ai/flows/generate-probable-jd";
import { testModel } from "@/ai/flows/test-flow";
import { getFirebaseAdmin } from "@/lib/firebase-admin";
import { createLogger } from "@/lib/logger";

const logger = createLogger("SERVER_ACTIONS");

export interface AnalysisResult {
  resumeAnalysis: ParseResumeAndExtractSkillsOutput;
  readinessScores: CalculateReadinessScoreOutput;
  gapAnalysis: IdentifySkillGapsAndSuggestActionsOutput;
  jd: string;
  companyName: string;
  resumeDataUri: string;
}

export interface AnalysisState {
  result: AnalysisResult | null;
  error: string | null;
  loading: boolean;
}

export interface CheatSheetState {
  questions: string[] | null;
  error: string | null;
}

export interface InterviewState {
    sessionId: string | null;
    error: string | null;
}


export async function analyzeResume(
  prevState: AnalysisState,
  formData: FormData
): Promise<AnalysisState> {
  logger.start("analyzeResume", { hasPrevState: !!prevState });
  
  const resumeFile = formData.get("resume") as File;
  let jdText = (formData.get("jd") as string || "").trim();
  const companyName = (formData.get("companyName") as string || "").trim();

  logger.step("Input Validation", { 
    hasResumeFile: !!resumeFile, 
    resumeFileType: resumeFile?.type,
    companyName,
    hasJd: !!jdText 
  });

  if (!resumeFile) {
    logger.warning("Validation Failed", "Resume file is missing");
    return { result: null, error: "Please provide a resume to analyze.", loading: false };
  }
  
  if (resumeFile.type !== "application/pdf") {
    logger.warning("Validation Failed", `Invalid file type: ${resumeFile.type}`);
    return { result: null, error: "Please upload a PDF file for the resume.", loading: false };
  }
   
  if (!companyName) {
    logger.warning("Validation Failed", "Company name is missing");
    return { result: null, error: "Please provide a company name.", loading: false };
  }

  logger.success("Validation Passed", "All inputs validated successfully");
  
  try {
    logger.step("Processing Resume File", { fileName: resumeFile.name, fileSize: resumeFile.size });
    const buffer = await resumeFile.arrayBuffer();
    const dataUri = `data:application/pdf;base64,${Buffer.from(buffer).toString("base64")}`;
    logger.success("Resume Processed", { dataUriLength: dataUri.length });
    
    logger.step("Extracting Skills from Resume", {});
    const resumeAnalysis = await parseResumeAndExtractSkills({ resumeDataUri: dataUri });
    logger.success("Skills Extracted", { 
      skillsCount: resumeAnalysis.skills?.length || 0,
      hasResumeText: !!resumeAnalysis.resumeText 
    });
    
    if(!resumeAnalysis.skills || resumeAnalysis.skills.length === 0) {
      logger.error("Skills Extraction Failed", "No skills found in resume");
      return { result: null, error: "Could not extract any skills from the resume. Please try another file.", loading: false };
    }
    
    if (!jdText) {
      logger.step("Generating Job Description", { companyName });
      const probableJdResult = await generateProbableJd({
          resumeText: resumeAnalysis.resumeText,
          companyName: companyName
      });
      jdText = probableJdResult.jdText;
      logger.success("Job Description Generated", { jdLength: jdText?.length || 0 });
    } else {
      logger.info("Using Provided Job Description", { jdLength: jdText.length });
    }

    if (!jdText) {
      logger.error("Job Description Generation Failed", "Could not generate or find JD");
      return { result: null, error: "Could not generate a job description. Please provide one.", loading: false };
    }
    
    logger.step("Calculating Readiness Score", {});
    const readinessScores = await calculateReadinessScore({
      resumeText: resumeAnalysis.resumeText,
      jdText: jdText,
    });
    
    // Log detailed match scores in human-readable format
    logger.info("═══════════════════════════════════════════════════════════", "");
    logger.info("📊 READINESS SCORES CALCULATED", "");
    logger.info("═══════════════════════════════════════════════════════════", "");
    logger.success("🎯 Core Tech Match", 
      `${(readinessScores.coreTechMatch * 100).toFixed(1)}% - Vector distance of skills`
    );
    logger.success("📚 Ecosystem/Tool Match", 
      `${(readinessScores.ecosystemToolMatch * 100).toFixed(1)}% - Synonym mapping of tools`
    );
    logger.success("💼 Seniority/Domain Match", 
      `${(readinessScores.seniorityDomainMatch * 100).toFixed(1)}%`
    );
    logger.info("📝 Seniority Reasoning", readinessScores.seniorityReasoning);
    logger.success("⭐ Overall Readiness Score", 
      `${(readinessScores.overallReadinessScore * 100).toFixed(1)}%`
    );
    logger.info("═══════════════════════════════════════════════════════════", "");

    logger.step("Identifying Skill Gaps", {});
    const gapAnalysis = await identifySkillGapsAndSuggestActions({
      resumeText: resumeAnalysis.resumeText,
      jdText: jdText,
      similarityScore: readinessScores.overallReadinessScore,
      seniorityReasoning: readinessScores.seniorityReasoning,
    });
    
    // Log red flag report in detail
    logger.info("═══════════════════════════════════════════════════════════", "");
    logger.info("🚩 RED FLAG REPORT SUMMARY", "");
    logger.info("═══════════════════════════════════════════════════════════", "");
    logger.warning("⚠️  Critical Gaps Count", `${gapAnalysis.criticalGaps?.length || 0} critical gap(s) found`);
    
    if (gapAnalysis.criticalGaps && gapAnalysis.criticalGaps.length > 0) {
      gapAnalysis.criticalGaps.forEach((gap, index) => {
        logger.error(`🚨 Red Flag #${index + 1}`, gap);
      });
    }
    
    logger.step("Most Critical Issue", gapAnalysis.missingCompetency || "N/A");
    logger.info("═══════════════════════════════════════════════════════════", "");

    const analysisResult: AnalysisResult = {
      resumeAnalysis,
      readinessScores,
      gapAnalysis,
      jd: jdText,
      companyName: companyName,
      resumeDataUri: dataUri,
    };

    logger.step("Preparing Final Result", {});
    const result = {
      result: analysisResult,
      error: null,
      loading: false,
    }

    logger.end("analyzeResume", { 
      success: true,
      companyName,
      overallScore: readinessScores.overallReadinessScore
    });

    return result;
    
  } catch (e: any) {
    logger.error("Analysis Failed", e);
    return { result: null, error: e.message || "An unknown error occurred during analysis.", loading: false };
  }
}

export async function startInterviewSession(
  prevState: InterviewState,
  formData: FormData
): Promise<InterviewState> {
  logger.start("startInterviewSession");
  
  const jdText = formData.get("jd") as string;
  const missingCompetency = formData.get("missingCompetency") as string;
  const resumeId = "mock_resume_id"; // Not available in this context

  logger.step("Input Validation", { hasJd: !!jdText, hasMissingCompetency: !!missingCompetency });

  if (!jdText || !missingCompetency) {
    logger.warning("Validation Failed", "Missing required fields");
    return { sessionId: null, error: "Job description and a skill to practice are required to start an interview." };
  }

  try {
    logger.step("Creating Interview Session", { resumeId, missingCompetency });
    const { sessionId } = await createDynamicMockInterviewSession({
      resumeId,
      jdText,
      skillGaps: [missingCompetency],
    });

    if(sessionId){
      logger.success("Interview Session Created", { sessionId });
      logger.step("Redirecting", { path: `/interview/${sessionId}` });
      redirect(`/interview/${sessionId}`);
    }
    
    logger.end("startInterviewSession", { sessionId });
    return { sessionId, error: null };

  } catch (e: any) {
    logger.error("Failed to Start Interview Session", e);
    return { sessionId: null, error: e.message || "Could not start the interview session." };
  }
}

export async function unlockCheatSheet(
  prevState: CheatSheetState,
  formData: FormData
): Promise<CheatSheetState> {
  logger.start("unlockCheatSheet");
  
  const companyName = formData.get("companyName") as string;
  const jdText = formData.get("jd") as string;

  logger.step("Input Validation", { companyName, hasJd: !!jdText });

  if (!companyName || !jdText) {
    logger.warning("Validation Failed", "Missing required fields");
    return { questions: null, error: "Company name and job description are required to generate the cheat sheet." };
  }
  
  try {
    logger.step("Processing Payment", { delay: "1500ms" });
    // Simulate payment processing delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    logger.success("Payment Processed", {});

    logger.step("Generating Company Secrets", { companyName });
    const result = await generateCompanySecrets({
      companyName,
      jdText,
    });

    if (!result.questions || result.questions.length === 0) {
      logger.error("Generation Failed", "No questions generated");
      return { questions: null, error: "Could not generate questions. Please try again." };
    }

    // Log all questions in detail
    logger.info("═══════════════════════════════════════════════════════════", "");
    logger.info("🔐 CHEAT SHEET UNLOCKED - QUESTIONS AVAILABLE", "");
    logger.info("═══════════════════════════════════════════════════════════", "");
    logger.success("📋 Company Secrets Unlocked", `${result.questions.length} questions for ${companyName}`);
    logger.info("💡 Interview Questions:", "");
    
    result.questions.forEach((question, index) => {
      logger.info(`   Q${index + 1}`, question);
    });
    
    logger.info("═══════════════════════════════════════════════════════════", "");
    
    logger.end("unlockCheatSheet", { questionsCount: result.questions.length });
    return { questions: result.questions, error: null };
  } catch (e: any) {
    logger.error("Cheat Sheet Unlock Failed", e);
    return { questions: null, error: e.message || "An unknown error occurred." };
  }
}

export async function runTest() {
  logger.start("runTest", { testInput: "space" });
  
  try {
    logger.step("Running Test Model", {});
    const result = await testModel("space");
    logger.end("runTest", { success: true, result });
    return { result, error: null };
  } catch (e: any) {
    logger.error("Test Failed", e);
    return { result: null, error: e.message || "An unknown error occurred during the test." };
  }
}
