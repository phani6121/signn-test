"use server";

import { getFirebaseAdmin } from '@/lib/firebase-admin';
import type { AnalysisResult } from '@/app/actions';
import { createLogger } from '@/lib/logger';

const logger = createLogger("FIRESTORE_ACTIONS");

export async function saveAnalysisAction(
  linkedinId: string,
  analysisResult: AnalysisResult
): Promise<{ success: boolean; analysisId?: string; error?: string }> {
  logger.start("saveAnalysisAction", { linkedinId, companyName: analysisResult.companyName });
  
  try {
    logger.step("Initializing Firebase Admin", {});
    const { db } = getFirebaseAdmin();
    logger.success("Firebase Admin Initialized", {});
    
    logger.step("Preparing Report Data", {});
    // Prepare the data for Firestore
    const reportData = {
      linkedinId,
      resumeDataUri: analysisResult.resumeDataUri,
      resumeText: analysisResult.resumeAnalysis?.resumeText,
      jd: analysisResult.jd,
      companyName: analysisResult.companyName,
      readinessScores: {
        overallReadinessScore: analysisResult.readinessScores.overallReadinessScore,
        coreTechMatch: analysisResult.readinessScores.coreTechMatch,
        ecosystemToolMatch: analysisResult.readinessScores.ecosystemToolMatch,
        seniorityDomainMatch: analysisResult.readinessScores.seniorityDomainMatch,
        seniorityReasoning: analysisResult.readinessScores.seniorityReasoning,
      },
      gapAnalysis: {
        criticalGaps: analysisResult.gapAnalysis.criticalGaps,
        missingCompetency: analysisResult.gapAnalysis.missingCompetency,
        keywordSuggestions: analysisResult.gapAnalysis.keywordSuggestions,
        bridgeAction: {
          quickFix: analysisResult.gapAnalysis.bridgeAction.quickFix,
          longTermGoal: analysisResult.gapAnalysis.bridgeAction.longTermGoal,
        },
        warmupQuestions: analysisResult.gapAnalysis.warmupQuestions,
      },
      resumeAnalysis: {
        skills: analysisResult.resumeAnalysis?.skills || [],
        resumeText: analysisResult.resumeAnalysis?.resumeText,
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    logger.step("Saving to Firestore", { collection: 'readinessReports' });
    // Save to Firestore collection 'readinessReports'
    const docRef = await db.collection('readinessReports').add(reportData);
    logger.success("Analysis Saved to Firestore", { analysisId: docRef.id });

    logger.end("saveAnalysisAction", { success: true, analysisId: docRef.id });
    return {
      success: true,
      analysisId: docRef.id,
    };
  } catch (error: any) {
    logger.error("Failed to Save Analysis to Firestore", error);
    return {
      success: false,
      error: error.message || 'Failed to save analysis to Firestore',
    };
  }
}

