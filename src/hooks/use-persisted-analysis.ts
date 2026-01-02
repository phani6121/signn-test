"use client";

import { useState, useEffect } from 'react';
import { getAllAnalysesFromIndexedDB } from '@/lib/indexeddb';
import type { AnalysisResult } from '@/app/actions';
import { createLogger } from '@/lib/logger';

const logger = createLogger("PERSISTED_ANALYSES_HOOK");

export interface PersistedAnalysis {
  id: string;
  companyName: string;
  jd: string;
  resumePdfDataUri: string;
  result: AnalysisResult;
  timestamp: number;
}

export function usePersistedAnalyses() {
  logger.start("usePersistedAnalyses Hook Initialized");
  
  const [analyses, setAnalyses] = useState<PersistedAnalysis[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadAnalyses = async () => {
      logger.step("Loading Analyses from IndexedDB", {});
      try {
        setIsLoading(true);
        const storedAnalyses = await getAllAnalysesFromIndexedDB();
        logger.success("Analyses Loaded from IndexedDB", { count: storedAnalyses.length });
        setAnalyses(storedAnalyses);
      } catch (error) {
        logger.error("Error Loading Analyses from IndexedDB", error);
      } finally {
        setIsLoading(false);
        logger.end("usePersistedAnalyses", { analysesCount: analyses.length });
      }
    };

    loadAnalyses();
  }, []);

  return { analyses, isLoading };
}

