"use client";

import { useState, useEffect } from 'react';
import type { AnalysisResult } from '@/app/actions';
import { createLogger } from '@/lib/logger';

const logger = createLogger("FIRESTORE_ANALYSES_HOOK");

export interface FirestoreAnalysis {
  id: string;
  companyName: string;
  jd: string;
  resumePdfDataUri: string;
  result: AnalysisResult;
  createdAt: Date;
  updatedAt: Date;
}

export function useFirestoreAnalyses() {
  logger.start("useFirestoreAnalyses Hook Initialized");
  
  const [analyses, setAnalyses] = useState<FirestoreAnalysis[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadAnalyses = async () => {
      logger.step("Loading Analyses from Firestore", {});
      try {
        setIsLoading(true);
        
        // Get linkedin_id from cookie
        logger.step("Extracting LinkedIn ID from Cookie", {});
        const cookies = document.cookie.split('; ');
        const linkedinIdCookie = cookies.find(row => row.startsWith('linkedin_id='));
        const linkedinId = linkedinIdCookie?.split('=')[1];

        if (!linkedinId) {
          logger.warning("No LinkedIn ID Found", "User not authenticated, skipping Firestore fetch");
          setAnalyses([]);
          setIsLoading(false);
          return;
        }

        logger.step("Fetching Analyses from API", { linkedinId, limit: 50 });
        // Fetch analyses from API
        const response = await fetch(`/api/readiness-reports?linkedinId=${encodeURIComponent(linkedinId)}&limit=50`);
        
        if (!response.ok) {
          logger.error("API Request Failed", `Status: ${response.status}, ${response.statusText}`);
          throw new Error('Failed to fetch analyses');
        }

        logger.step("Parsing API Response", {});
        const data = await response.json();
        
        if (data.success && data.reports) {
          logger.step("Transforming Firestore Data", { reportsCount: data.reports.length });
          // Transform Firestore data to match the expected format
          const transformedAnalyses: FirestoreAnalysis[] = data.reports.map((report: any) => {
            // Handle Firestore Timestamp conversion
            const parseDate = (dateValue: any): Date => {
              if (!dateValue) return new Date();
              if (dateValue.toDate && typeof dateValue.toDate === 'function') {
                return dateValue.toDate();
              }
              if (dateValue._seconds) {
                return new Date(dateValue._seconds * 1000);
              }
              if (typeof dateValue === 'string') {
                return new Date(dateValue);
              }
              return new Date(dateValue);
            };

            return {
              id: report.id,
              companyName: report.companyName,
              jd: report.jd,
              resumePdfDataUri: report.resumeDataUri,
              result: {
                resumeAnalysis: report.resumeAnalysis || {},
                readinessScores: report.readinessScores,
                gapAnalysis: report.gapAnalysis,
                jd: report.jd,
                companyName: report.companyName,
                resumeDataUri: report.resumeDataUri,
              },
              createdAt: parseDate(report.createdAt),
              updatedAt: parseDate(report.updatedAt),
            };
          });
          
          logger.success("Analyses Loaded from Firestore", `Count: ${transformedAnalyses.length}`);
          setAnalyses(transformedAnalyses);
        } else {
          logger.warning("No Reports in Response", `Success: ${data.success}`);
          setAnalyses([]);
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        logger.error("Error Loading Analyses from Firestore", errorMessage);
        setAnalyses([]);
      } finally {
        setIsLoading(false);
        logger.end("useFirestoreAnalyses", `Analyses Count: ${analyses.length}`);
      }
    };

    loadAnalyses();
  }, []);

  return { analyses, isLoading };
}

