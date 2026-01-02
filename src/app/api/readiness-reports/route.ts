import { NextRequest, NextResponse } from 'next/server';
import { getFirebaseAdmin } from '@/lib/firebase-admin';
import type { AnalysisResult } from '@/app/actions';
import type { Query } from 'firebase-admin/firestore';
import { createLogger } from '@/lib/logger';

const logger = createLogger("API_READINESS_REPORTS");

interface ReadinessReportData {
  resumeDataUri: string;
  resumeText?: string;
  jd: string;
  companyName: string;
  readinessScores: {
    overallReadinessScore: number;
    coreTechMatch: number;
    ecosystemToolMatch: number;
    seniorityDomainMatch: number;
    seniorityReasoning: string;
  };
  gapAnalysis: {
    criticalGaps: string[];
    missingCompetency: string;
    keywordSuggestions: string[];
    bridgeAction: {
      quickFix: string;
      longTermGoal: string;
    };
    warmupQuestions: string[];
  };
  resumeAnalysis?: {
    skills?: string[];
    resumeText?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

export async function POST(request: NextRequest) {
  logger.start("POST /api/readiness-reports");
  
  try {
    logger.step("Initializing Firebase Admin", {});
    const { db } = getFirebaseAdmin();
    logger.success("Firebase Admin Initialized", {});
    
    logger.step("Parsing Request Body", {});
    const body = await request.json();
    const analysisResult: AnalysisResult = body.analysisResult;

    if (!analysisResult) {
      logger.warning("Validation Failed", "Analysis result is missing");
      return NextResponse.json(
        { success: false, error: 'Analysis result is required' },
        { status: 400 }
      );
    }

    logger.step("Preparing Report Data", { companyName: analysisResult.companyName });
    // Prepare the data for Firestore
    const reportData: ReadinessReportData = {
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
    logger.success("Report Saved to Firestore", { reportId: docRef.id });

    logger.end("POST /api/readiness-reports", { success: true, reportId: docRef.id });
    return NextResponse.json({
      success: true,
      reportId: docRef.id,
      message: 'Readiness report saved successfully',
      timestamp: new Date().toISOString(),
    });

  } catch (error: any) {
    logger.error("Failed to Save Readiness Report", error);
    
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to save readiness report',
        hint: error.message?.includes('FIREBASE_SERVICE_ACCOUNT_KEY')
          ? 'Please check your Firebase service account key configuration'
          : 'Check your Firebase configuration and network connection',
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  logger.start("GET /api/readiness-reports");
  
  try {
    logger.step("Initializing Firebase Admin", {});
    const { db } = getFirebaseAdmin();
    logger.success("Firebase Admin Initialized", {});
    
    logger.step("Parsing Query Parameters", {});
    const { searchParams } = new URL(request.url);
    const reportId = searchParams.get('id');
    const companyName = searchParams.get('companyName');
    const linkedinId = searchParams.get('linkedinId');
    const limit = parseInt(searchParams.get('limit') || '10');

    logger.step("Query Parameters", { reportId, companyName, linkedinId, limit });

    if (reportId) {
      logger.step("Fetching Specific Report", { reportId });
      // Get a specific report
      const doc = await db.collection('readinessReports').doc(reportId).get();
      
      if (!doc.exists) {
        logger.warning("Report Not Found", { reportId });
        return NextResponse.json(
          { success: false, error: 'Report not found' },
          { status: 404 }
        );
      }

      logger.success("Report Retrieved", { reportId });
      logger.end("GET /api/readiness-reports", { success: true, reportId });
      return NextResponse.json({
        success: true,
        report: { id: doc.id, ...doc.data() },
      });
    }

    logger.step("Building Query", {});
    // Get multiple reports
    let query: Query = db.collection('readinessReports');
    
    if (linkedinId) {
      logger.step("Filtering by LinkedIn ID", { linkedinId });
      query = query.where('linkedinId', '==', linkedinId);
    } else if (companyName) {
      logger.step("Filtering by Company Name", { companyName });
      query = query.where('companyName', '==', companyName);
    }
    
    logger.step("Applying Sorting and Limit", { limit });
    query = query.orderBy('createdAt', 'desc').limit(limit);
    
    logger.step("Executing Query", {});
    const snapshot = await query.get();
    const reports = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    logger.success("Reports Retrieved", { count: reports.length });
    logger.end("GET /api/readiness-reports", { success: true, count: reports.length });
    return NextResponse.json({
      success: true,
      reports,
      count: reports.length,
    });

  } catch (error: any) {
    logger.error("Failed to Fetch Readiness Reports", error);
    
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to fetch readiness reports',
      },
      { status: 500 }
    );
  }
}

