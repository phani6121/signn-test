"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import {
  FileText,
  Briefcase,
  Loader2,
  AlertCircle,
  Upload,
  Building,
  Lock,
  Timer,
  Users,
  Eye,
  AlertTriangle,
  Lightbulb,
  ShieldCheck,
  IndianRupee,
} from "lucide-react";
import React, { useState, useEffect } from "react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import Header from "@/components/app/header";
import AnalysisResults from "@/components/app/analysis-results";
import { analyzeResume, type AnalysisState } from "@/app/actions";
import { Badge } from "@/components/ui/badge";
import { saveAnalysisToIndexedDB } from "@/lib/indexeddb";
import { usePersistedAnalyses } from "@/hooks/use-persisted-analysis";
import { useFirestoreAnalyses } from "@/hooks/use-firestore-analyses";
import { useAuth } from "@/hooks/use-auth";
import { saveAnalysisAction } from "@/app/actions-firestore";
import { ArrowRight } from "lucide-react";
import { createLogger } from "@/lib/logger";

const logger = createLogger("ANALYZE_PAGE");

// Unified type for both IndexedDB and Firestore analyses
type UnifiedAnalysis = {
  id: string;
  companyName: string;
  jd: string;
  resumePdfDataUri: string;
  result: any;
  timestamp?: number;
  createdAt?: Date;
};

const initialState: AnalysisState = {
  result: null,
  error: null,
  loading: false,
};

const rotatingMessages = [
  "Scanning your resume against hiring signals…",
  "Comparing skills with similar shortlisted candidates…",
  "Detecting seniority and role mismatch…",
  "Estimating market salary range…",
];

const mainLoadingStates = [
  "Analyzing...",
  "Identifying recruiter rejection signals...",
  "Finalizing Red Flag Report...",
];

function SubmitButton() {
  const { pending } = useFormStatus();
  const [rotatingMessage, setRotatingMessage] = useState(rotatingMessages[0]);
  const [mainMessage, setMainMessage] = useState(mainLoadingStates[0]);

  useEffect(() => {
    if (pending) {
      // Reset messages on new submission
      setMainMessage(mainLoadingStates[0]);
      setRotatingMessage(rotatingMessages[0]);

      // Rotating messages interval
      let rotatingIndex = 0;
      const rotatingInterval = setInterval(() => {
        rotatingIndex = (rotatingIndex + 1) % rotatingMessages.length;
        setRotatingMessage(rotatingMessages[rotatingIndex]);
      }, 2000); // Slower rotation for readability

      // Main message progression
      const timeout1 = setTimeout(() => {
        setMainMessage(mainLoadingStates[1]);
      }, 6000);

      const timeout2 = setTimeout(() => {
        setMainMessage(mainLoadingStates[2]);
      }, 12000);

      return () => {
        clearInterval(rotatingInterval);
        clearTimeout(timeout1);
        clearTimeout(timeout2);
      };
    }
  }, [pending]);

  return (
    <div className="flex flex-col items-center gap-2">
      <Button
        type="submit"
        disabled={pending}
        className="w-full font-semibold"
        size="lg"
      >
        {pending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" /> {mainMessage}
          </>
        ) : (
          "Check my interview readiness"
        )}
      </Button>
      {pending ? (
        <div className="text-center text-xs text-muted-foreground animate-in fade-in duration-500">
          <p className="h-4">{rotatingMessage}</p>
          <p className="mt-2">Usually takes 12–18 seconds</p>
          <p className="mt-1">
            “Most candidates lose interviews due to just 2–3 hidden gaps.”
          </p>
        </div>
      ) : (
         <p className="text-center text-xs text-muted-foreground">
            Based on real recruiter signals.
        </p>
      )}
    </div>
  );
}


function ResultsTeaser() {
  return (
    <div className="relative w-full h-full flex flex-col rounded-lg bg-card p-6 shadow-lg overflow-hidden">
      <div className="text-center mb-6">
        <h3 className="font-headline text-2xl font-bold text-foreground">See what recruiters see in the first 7 seconds</h3>
      </div>
      
      <div className="space-y-6 flex-1 flex flex-col">
        {/* Readiness Dial */}
        <div className="flex flex-col items-center">
          <div className="relative h-24 w-24">
            <svg className="h-full w-full" viewBox="0 0 120 120">
              <circle className="text-muted/10" strokeWidth="10" stroke="currentColor" fill="transparent" r="52" cx="60" cy="60" />
              <circle strokeWidth="10" strokeDasharray="326" strokeDashoffset="210" strokeLinecap="round" stroke="hsl(var(--destructive))" fill="transparent" r="52" cx="60" cy="60" transform="rotate(-90 60 60)" />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="font-headline text-3xl font-bold text-destructive/80 blur-[2px]">42%</span>
            </div>
          </div>
          <p className="text-xs font-semibold text-muted-foreground mt-2">Overall Filter Pass Rate</p>
        </div>

        {/* Red Flag List */}
        <div className="relative rounded-lg border border-destructive/20 bg-destructive/5 p-4">
          <div className="absolute inset-0 bg-background/50 backdrop-blur-sm z-10 flex items-center justify-center">
            <p className="font-bold text-destructive text-center p-2 rounded-md bg-destructive/10">3 Critical Rejection Risks Detected</p>
          </div>
          <div className="space-y-2 blur-[3px] select-none">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-destructive" />
              <div className="h-4 w-3/4 bg-muted-foreground/20 rounded"></div>
            </div>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-destructive" />
              <div className="h-4 w-1/2 bg-muted-foreground/20 rounded"></div>
            </div>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-destructive" />
              <div className="h-4 w-2/3 bg-muted-foreground/20 rounded"></div>
            </div>
          </div>
        </div>

        {/* Salary Potential */}
        <div className="relative rounded-lg border border-green-500/20 bg-green-500/5 p-4">
           <div className="absolute inset-0 bg-background/50 backdrop-blur-sm z-10 flex items-center justify-center">
            <p className="font-bold text-green-600 text-center p-2 rounded-md bg-green-500/10">Identifying ₹3.5L+ in missing skill value</p>
          </div>
          <div className="space-y-2 blur-[3px] select-none">
            <div className="flex items-center gap-2">
              <IndianRupee className="h-4 w-4 text-green-600" />
              <div className="h-5 w-full bg-green-500/20 rounded-full">
                <div className="h-5 w-2/3 bg-green-500/50 rounded-full"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Partner Logos */}
      <div className="mt-auto pt-6 text-center">
        <p className="text-xs font-semibold text-muted-foreground mb-3">Reach a 90% Readiness Score to unlock direct referrals to these partners</p>
        <div className="flex justify-center items-center gap-6 opacity-40 grayscale">
          <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="h-5 w-auto"><title>Google</title><path d="M12.48 10.92v3.28h7.84c-.24 1.84-.85 3.18-1.73 4.1-1.05 1.05-2.36 1.95-4.25 1.95-3.37 0-6.13-2.5-6.13-5.5s2.76-5.5 6.13-5.5c1.9 0 3.1.75 4.04 1.65l2.35-2.35C17.2 2.45 15.15 1.5 12.48 1.5 7.18 1.5 3 5.65 3 11s4.18 9.5 9.48 9.5c2.6 0 4.9-1 6.6-2.65 1.8-1.8 2.5-4.4 2.5-6.85 0-.5-.05-.95-.1-1.4z" fill="currentColor"/></svg>
          <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="h-5 w-auto"><title>Microsoft</title><path d="M11.4 24H0V12.6h11.4V24ZM24 24H12.6V12.6H24V24ZM11.4 11.4H0V0h11.4v11.4Zm12.6 0H12.6V0H24v11.4Z" fill="currentColor"/></svg>
          <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="h-7 w-auto"><title>TCS</title><path d="M19.508.435h-3.411v17.472h-1.996v-6.314H8.72v6.314H6.71V.435H3.313v23.13h5.406v-5.26h2.181v5.26h5.61v-5.26h2.184v5.26h5.405V.435h-9.59z" fill="currentColor"/></svg>
        </div>
      </div>
    </div>
  );
}


export default function AnalyzePage() {
  logger.start("AnalyzePage Component Mounted");
  
  const [state, formAction] = useActionState(analyzeResume, initialState);
  const [fileName, setFileName] = React.useState("");
  const [companyName, setCompanyName] = React.useState("");
  const [jobDescription, setJobDescription] = React.useState("");
  const [resumeDataUri, setResumeDataUri] = React.useState("");
  const [restoredAnalysis, setRestoredAnalysis] = React.useState<UnifiedAnalysis | null>(null);
  const { analyses: indexeddbAnalyses, isLoading: indexeddbLoading } = usePersistedAnalyses();
  const { analyses: firestoreAnalyses, isLoading: firestoreLoading } = useFirestoreAnalyses();
  const [showRecentAnalyses, setShowRecentAnalyses] = useState(true);
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  
  logger.step("Component State Initialized", { 
    isAuthenticated, 
    indexeddbCount: indexeddbAnalyses.length,
    firestoreCount: firestoreAnalyses.length
  });
  
  // Use Firestore analyses if authenticated, otherwise IndexedDB
  const analyses = isAuthenticated ? firestoreAnalyses : indexeddbAnalyses;
  const isLoading = isAuthenticated ? firestoreLoading : indexeddbLoading;
  
  logger.step("Analysis Source Selected", { 
    source: isAuthenticated ? 'Firestore' : 'IndexedDB',
    analysesCount: analyses.length
  });
  
  // Helper to get timestamp from either source
  const getAnalysisDate = (analysis: any): Date => {
    if (analysis.timestamp) {
      return new Date(analysis.timestamp);
    } else if (analysis.createdAt) {
      return analysis.createdAt instanceof Date ? analysis.createdAt : new Date(analysis.createdAt);
    }
    return new Date();
  };
  
  // Auto-restore most recent analysis if user is authenticated
  useEffect(() => {
    if (isAuthenticated && !authLoading && analyses.length > 0 && !restoredAnalysis && !state.result) {
      const mostRecent = analyses[0];
      logger.step("Auto-Restoring Analysis", { 
        analysisId: mostRecent.id,
        companyName: mostRecent.companyName 
      });
      handleRestoreAnalysis(mostRecent);
    }
  }, [isAuthenticated, authLoading, analyses.length]);
  
  // Save analysis to IndexedDB (logged-out) or Firestore (logged-in)
  useEffect(() => {
    if (state.result && !authLoading) {
      logger.step("Analysis Result Received", { 
        companyName: state.result.companyName,
        overallScore: state.result.readinessScores.overallReadinessScore
      });
      
      const saveAnalysis = async () => {
        try {
          if (isAuthenticated) {
            logger.step("Saving to Firestore", { isAuthenticated: true });
            // Save to Firestore for authenticated users
            const linkedinId = document.cookie
              .split('; ')
              .find(row => row.startsWith('linkedin_id='))
              ?.split('=')[1];
            
            if (linkedinId) {
              logger.step("LinkedIn ID Found", { linkedinId });
              const result = await saveAnalysisAction(linkedinId, state.result!);
              if (result.success) {
                logger.success("Analysis Saved to Firestore", { analysisId: result.analysisId });
              } else {
                logger.error("Failed to Save to Firestore", { error: result.error });
              }
            } else {
              logger.warning("LinkedIn ID Not Found", "Cannot save to Firestore");
            }
          } else {
            logger.step("Saving to IndexedDB", { isAuthenticated: false });
            // Save to IndexedDB for logged-out users
            const analysisId = await saveAnalysisToIndexedDB(state.result!);
            logger.success("Analysis Saved to IndexedDB", { analysisId });
          }
        } catch (error) {
          logger.error("Failed to Save Analysis", error);
        }
      };
      saveAnalysis();
      setShowRecentAnalyses(false);
    }
  }, [state.result, isAuthenticated, authLoading]);
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      logger.step("File Selected", { 
        fileName: selectedFile.name,
        fileSize: selectedFile.size,
        fileType: selectedFile.type
      });
      setFileName(selectedFile.name);
      setResumeDataUri(""); // Clear restored PDF if user uploads a new one
    } else {
      logger.step("File Selection Cleared", {});
      setFileName("");
    }
  };

  const handleFormSubmit = async (formData: FormData) => {
    logger.start("Form Submission", { 
      companyName: formData.get("companyName") as string,
      hasJd: !!formData.get("jd"),
      hasResume: formData.has("resume"),
      hasResumeDataUri: !!resumeDataUri
    });
    
    // If we have a restored PDF but no new file was uploaded, convert the dataUri back to a File
    if (resumeDataUri && !formData.has("resume")) {
      logger.step("Converting DataUri to File", {});
      try {
        const response = await fetch(resumeDataUri);
        const blob = await response.blob();
        const file = new File([blob], "resume.pdf", { type: "application/pdf" });
        formData.set("resume", file);
        logger.success("DataUri Converted to File", { fileSize: blob.size });
      } catch (error) {
        logger.error("Error Converting PDF DataUri", error);
      }
    }
    
    logger.step("Submitting Form to Server Action", {});
    formAction(formData);
  };
  
  const handleRestoreAnalysis = (analysis: typeof analyses[0]) => {
    // Restore the form fields from saved analysis
    logger.step("Restoring Analysis", { 
      analysisId: analysis.id,
      companyName: analysis.companyName || analysis.result.companyName
    });
    setCompanyName(analysis.companyName || analysis.result.companyName || "");
    setJobDescription(analysis.jd || analysis.result.jd || "");
    setResumeDataUri(analysis.resumePdfDataUri || "");
    logger.success("Analysis Restored", { 
      analysisId: analysis.id,
      hasCompanyName: !!companyName,
      hasJd: !!jobDescription,
      hasResumeDataUri: !!resumeDataUri
    });
    setFileName("Resume (Restored)");
    setRestoredAnalysis(analysis);
    setShowRecentAnalyses(false);
  };
  
  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1 p-4 md:p-8">
        <div className="mx-auto max-w-6xl">
          {/* Show recent analyses only for logged-out users */}
          {analyses.length > 0 && !state.result && !restoredAnalysis && showRecentAnalyses && !isLoading && !isAuthenticated && (
            <Card className="mb-8 border-blue-500/50 bg-blue-500/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Your Recent Analyses
                </CardTitle>
                <CardDescription>
                  These are saved locally on your device. Login to sync them to your account.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {analyses.slice(0, 3).map((analysis) => (
                    <button
                      key={analysis.id}
                      onClick={() => handleRestoreAnalysis(analysis)}
                      className="w-full text-left rounded-lg border p-3 hover:bg-accent/50 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-sm">{analysis.result.companyName}</p>
                          <p className="text-xs text-muted-foreground">
                            {getAnalysisDate(analysis).toLocaleDateString()}
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <div className="grid gap-8 md:grid-cols-2">
            <Card className="shadow-lg relative">
              <CardHeader>
                <CardTitle className="font-headline text-2xl tracking-tight">
                  Why recruiters reject your resume (revealed in 30 seconds)
                </CardTitle>
                <CardDescription>
                  Based on real hiring signals, not keywords.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form action={handleFormSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="resume" className="flex items-center gap-2">
                      <FileText className="h-5 w-5" />
                      Upload Your Resume
                    </Label>
                    <div className="relative">
                      <Label
                        htmlFor="resume"
                        className="flex cursor-pointer items-center justify-center gap-2 rounded-md border-2 border-dashed border-input p-6 text-sm text-muted-foreground transition-colors hover:border-primary hover:bg-accent/20"
                      >
                        <Upload className="h-5 w-5" />
                        <span>{fileName || "Click to upload a PDF"}</span>
                      </Label>
                      <input
                        id="resume"
                        name="resume"
                        type="file"
                        className="sr-only"
                        accept=".pdf"
                        onChange={handleFileChange}
                        required={!resumeDataUri}
                      />
                    </div>
                     <div className="mt-4 grid grid-cols-3 gap-4 text-center text-xs text-muted-foreground">
                        <div className="flex items-center justify-center gap-1.5">
                            <Lock className="h-4 w-4" />
                            <span>No signup required</span>
                        </div>
                        <div className="flex items-center justify-center gap-1.5">
                            <Timer className="h-4 w-4" />
                            <span>Takes less than 30s</span>
                        </div>
                        <div className="flex items-center justify-center gap-1.5">
                            <Users className="h-4 w-4" />
                            <span>Used by 1,000+ candidates</span>
                        </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="companyName"
                      className="flex items-center gap-2"
                    >
                      <Building className="h-5 w-5" />
                      Target Company Name
                    </Label>
                    <Input
                      id="companyName"
                      name="companyName"
                      placeholder="e.g., Google, TCS, etc."
                      className="text-sm"
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="jd" className="flex items-center gap-2">
                      <Briefcase className="h-5 w-5" />
                      Paste the Job Description
                    </Label>
                    <Textarea
                      id="jd"
                      name="jd"
                      placeholder="We'll generate one if it's empty."
                      className="min-h-[200px] text-sm"
                      value={jobDescription}
                      onChange={(e) => setJobDescription(e.target.value)}
                    />
                  </div>

                  <div className="flex flex-col gap-4">
                    <SubmitButton />
                    {restoredAnalysis && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setRestoredAnalysis(null);
                          setCompanyName("");
                          setJobDescription("");
                          setFileName("");
                        }}
                      >
                        Start New Analysis
                      </Button>
                    )}
                  </div>
                </form>
              </CardContent>
            </Card>

            <div className="flex items-center justify-center rounded-lg">
              {state.result ? (
                <AnalysisResults result={state.result} />
              ) : restoredAnalysis ? (
                <AnalysisResults result={restoredAnalysis.result} />
              ) : (
                <ResultsTeaser />
              )}
            </div>
          </div>
          {state.error && (
            <Alert variant="destructive" className="mt-8 shadow-md">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Analysis Failed</AlertTitle>
              <AlertDescription>{state.error}</AlertDescription>
            </Alert>
          )}
        </div>
      </main>
    </div>
  );
}
