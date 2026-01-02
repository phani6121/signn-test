import type { AnalysisResult } from '@/app/actions';
import { createLogger } from '@/lib/logger';

const logger = createLogger("INDEXEDDB");

const DB_NAME = 'ResumeAnalysisDB';
const STORE_NAME = 'analyses';
const DB_VERSION = 1;

interface StoredAnalysis {
  id: string;
  companyName: string;
  jd: string;
  resumePdfDataUri: string;
  result: AnalysisResult;
  timestamp: number;
}

// Initialize IndexedDB
function openDB(): Promise<IDBDatabase> {
  logger.step("Opening IndexedDB", { dbName: DB_NAME, version: DB_VERSION });
  
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      logger.error("IndexedDB Open Failed", request.error);
      reject(request.error);
    };
    
    request.onsuccess = () => {
      logger.success("IndexedDB Opened", {});
      resolve(request.result);
    };

    request.onupgradeneeded = (event) => {
      logger.step("IndexedDB Upgrade Needed", {});
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        logger.step("Creating Object Store", { storeName: STORE_NAME });
        const objectStore = db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: false });
        objectStore.createIndex('timestamp', 'timestamp', { unique: false });
        objectStore.createIndex('companyName', 'companyName', { unique: false });
        logger.success("Object Store Created", { storeName: STORE_NAME });
      }
    };
  });
}

// Save analysis to IndexedDB
export async function saveAnalysisToIndexedDB(analysisResult: AnalysisResult): Promise<string> {
  logger.start("saveAnalysisToIndexedDB", { companyName: analysisResult.companyName });
  
  try {
    logger.step("Opening Database Connection", {});
    const db = await openDB();
    const id = `analysis_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    logger.step("Generated Analysis ID", { id });
    
    const analysis: StoredAnalysis = {
      id,
      companyName: analysisResult.companyName,
      jd: analysisResult.jd,
      resumePdfDataUri: analysisResult.resumeDataUri,
      result: analysisResult,
      timestamp: Date.now(),
    };

    logger.step("Starting Transaction", { storeName: STORE_NAME });
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.add(analysis);

      request.onsuccess = () => {
        logger.success("Analysis Saved to IndexedDB", { id, companyName: analysisResult.companyName });
        logger.end("saveAnalysisToIndexedDB", { id });
        resolve(id);
      };
      
      request.onerror = () => {
        logger.error("Failed to Save to IndexedDB", request.error);
        reject(request.error);
      };
    });
  } catch (error) {
    logger.error("Error Saving to IndexedDB", error);
    throw error;
  }
}

// Get all analyses from IndexedDB
export async function getAllAnalysesFromIndexedDB(): Promise<StoredAnalysis[]> {
  logger.start("getAllAnalysesFromIndexedDB");
  
  try {
    logger.step("Opening Database Connection", {});
    const db = await openDB();
    
    logger.step("Starting Read Transaction", { storeName: STORE_NAME });
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const index = store.index('timestamp');
      const request = index.openCursor(null, 'prev'); // Sort by timestamp descending

      const analyses: StoredAnalysis[] = [];

      request.onsuccess = (event) => {
        const cursor = (event.target as IDBRequest<IDBCursorWithValue>).result;
        if (cursor) {
          analyses.push(cursor.value);
          cursor.continue();
        } else {
          logger.success("Analyses Retrieved from IndexedDB", { count: analyses.length });
          logger.end("getAllAnalysesFromIndexedDB", { count: analyses.length });
          resolve(analyses);
        }
      };

      request.onerror = () => {
        logger.error("Failed to Read from IndexedDB", request.error);
        reject(request.error);
      };
    });
  } catch (error) {
    logger.error("Error Reading from IndexedDB", error);
    return [];
  }
}

// Delete analysis from IndexedDB
export async function deleteAnalysisFromIndexedDB(id: string): Promise<void> {
  logger.start("deleteAnalysisFromIndexedDB", { id });
  
  try {
    logger.step("Opening Database Connection", {});
    const db = await openDB();
    
    logger.step("Starting Delete Transaction", { id });
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete(id);

      request.onsuccess = () => {
        logger.success("Analysis Deleted from IndexedDB", { id });
        logger.end("deleteAnalysisFromIndexedDB", { id });
        resolve();
      };
      
      request.onerror = () => {
        logger.error("Failed to Delete from IndexedDB", request.error);
        reject(request.error);
      };
    });
  } catch (error) {
    logger.error("Error Deleting from IndexedDB", error);
    throw error;
  }
}

