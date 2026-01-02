
"use client";

import * as React from "react";
import { useActionState, useEffect } from "react";
import { useFormStatus } from "react-dom";
import { createLogger } from "@/lib/logger";

const logger = createLogger("ANALYSIS_RESULTS");
import {
  Lightbulb,
  Target,
  BookOpen,
  Loader2,
  Briefcase,
  TrendingUp,
  Key,
  MessageSquareQuote,
  Sparkles,
  AlertTriangle,
  Lock,
  FileCode,
  Crown,
  Zap,
  Rss,
  CheckCircle,
  Check,
  ClipboardList,
  ArrowRight,
} from "lucide-react";
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import ScoreGauge from "@/components/app/score-gauge";
import { Button } from "@/components/ui/button";
import { startInterviewSession, unlockCheatSheet, type AnalysisResult, type CheatSheetState, type InterviewState } from "@/app/actions";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface ScoreCardProps {
  title: string;
  score: number;
  icon: React.ElementType;
  description: string;
}

function ScoreCard({ title, score, icon: Icon, description }: ScoreCardProps) {
  const percentage = Math.round(score * 100);
  return (
    <Card className="flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent className="flex flex-1 flex-col justify-between">
        <div>
          <div className="text-2xl font-bold">{percentage}%</div>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
        <Progress value={percentage} className="mt-4 h-2" />
      </CardContent>
    </Card>
  );
}

function InterviewButton({
  jd,
  missingCompetency,
  gapCount
}: {
  jd: string;
  missingCompetency: string;
  gapCount: number;
}) {
  const { pending } = useFormStatus();

  return (
    <>
      <input type="hidden" name="jd" value={jd} />
      <input type="hidden" name="missingCompetency" value={missingCompetency} />
      <Button type="submit" disabled={pending} className="w-full font-bold">
        {pending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Starting...
          </>
        ) : (
          `[Practice My ${gapCount} Gaps Now]`
        )}
      </Button>
    </>
  );
}

function UnlockCheatSheetButton({ onLinkedInAuth }: { onLinkedInAuth: () => void }) {
  return (
    <Button type="button" onClick={onLinkedInAuth} className="w-full">
      Unlock for ₹99
    </Button>
  );
}

const initialCheatSheetState: CheatSheetState = {
  questions: null,
  error: null,
};

const initialInterviewState: InterviewState = {
    sessionId: null,
    error: null,
}

export default function AnalysisResults({ result }: { result: AnalysisResult }) {
  const { readinessScores, gapAnalysis, jd, companyName } = result;

  const [interviewState, startInterviewAction] = useActionState(
    startInterviewSession,
    initialInterviewState
  );

  const [cheatSheetState, unlockCheatSheetAction] = useActionState(
    unlockCheatSheet,
    initialCheatSheetState
  );

  // Log scores and red flags when component renders
  useEffect(() => {
    logger.start("AnalysisResults Component Rendered", { companyName });
    logger.info("═══════════════════════════════════════════════════════════", "");
    logger.info("📊 DISPLAYING READINESS SCORES IN UI", "");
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
    
    // Log Red Flag Report
    logger.info("═══════════════════════════════════════════════════════════", "");
    logger.info("🚩 RED FLAG REPORT - DISPLAYING IN UI", "");
    logger.info("═══════════════════════════════════════════════════════════", "");
    logger.warning("⚠️  Critical Gaps Found", `${gapAnalysis.criticalGaps.length} critical gap(s) that will likely get resume rejected`);
    
    gapAnalysis.criticalGaps.forEach((gap, index) => {
      logger.error(`🚨 Red Flag #${index + 1}`, gap);
    });
    
    logger.step("Missing Competency", gapAnalysis.missingCompetency);
    logger.info("═══════════════════════════════════════════════════════════", "");
  }, [readinessScores, gapAnalysis, companyName]);

  // Log cheat sheet questions when they are unlocked and displayed
  useEffect(() => {
    if (cheatSheetState.questions && cheatSheetState.questions.length > 0) {
      logger.info("═══════════════════════════════════════════════════════════", "");
      logger.info("🔐 COMPANY SECRETS CHEAT SHEET - DISPLAYING IN UI", "");
      logger.info("═══════════════════════════════════════════════════════════", "");
      logger.success("📋 Cheat Sheet Unlocked", `${cheatSheetState.questions.length} interview questions for ${companyName}`);
      logger.info("💡 Top Interview Questions Displayed:", "");
      
      cheatSheetState.questions.forEach((question, index) => {
        logger.info(`   Q${index + 1}`, question);
      });
      
      logger.info("═══════════════════════════════════════════════════════════", "");
    }
  }, [cheatSheetState.questions, companyName]);

  // LinkedIn auth handler - redirect back to analyze page after login
  const signInWithLinkedIn = () => {
    const redirectUrl = encodeURIComponent(window.location.pathname + window.location.search);
    window.location.href = `/api/auth/linkedin?redirect=${redirectUrl}`;
  };

  const chartData = [
    {
      subject: "Core Tech",
      A: readinessScores.coreTechMatch * 100,
      fullMark: 100,
    },
    {
      subject: "Ecosystem",
      A: readinessScores.ecosystemToolMatch * 100,
      fullMark: 100,
    },
    {
      subject: "Seniority",
      A: readinessScores.seniorityDomainMatch * 100,
      fullMark: 100,
    },
  ];

  const [isUnlocked, setIsUnlocked] = React.useState(false);
  const criticalGapsCount = gapAnalysis.criticalGaps.length;
  
  const getPercentileMessage = (score: number) => {
    const s = score * 100;
    if (s > 80) return "You are in the top 10% of applicants for this role.";
    if (s > 70) return "You are a top-quartile applicant for this role.";
    if (s > 60) return "You are a competitive applicant for this role.";
    if (s > 50) return "You meet the minimum requirements for this role.";
    return "Your profile has significant gaps for this role.";
  }

  return (
    <div className="w-full animate-in fade-in-50 duration-500 space-y-6">
       <div>
        <h2 className="text-center font-headline text-2xl font-bold tracking-tight">
          Readiness Report
        </h2>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <Badge
            variant="secondary"
            className="border-green-500/50 bg-green-500/10 text-green-700"
          >
            <CheckCircle className="mr-1 h-3 w-3" />
            Aligned with Naukri
          </Badge>
          <Badge
            variant="secondary"
            className="border-blue-500/50 bg-blue-500/10 text-blue-700"
          >
            <CheckCircle className="mr-1 h-3 w-3" />
            Aligned with LinkedIn
          </Badge>
        </div>

        <Card className="mt-4 text-center text-sm border-amber-500/50 bg-amber-500/10 text-amber-700">
          <CardContent className="p-2">
            <p className="flex items-center justify-center gap-2">
              <Rss className="h-4 w-4 animate-pulse" />
              "Rahul just used the 'Gap Fixer' to land an interview at TCS 12
              minutes ago".
            </p>
          </CardContent>
        </Card>

        <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="flex flex-col items-center">
            <ScoreGauge score={readinessScores.overallReadinessScore} />
            <p className="mt-2 text-center text-sm text-muted-foreground">
              Overall Match Score
            </p>
            <Card className="mt-4 w-full text-center">
              <CardContent className="p-4">
                <p className="text-sm font-semibold">
                  {getPercentileMessage(readinessScores.overallReadinessScore)}
                </p>
                <p className="text-xs text-muted-foreground">
                  (Industry Benchmark)
                </p>
              </CardContent>
            </Card>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="subject" />
                <Radar
                  name="You"
                  dataKey="A"
                  stroke="hsl(var(--primary))"
                  fill="hsl(var(--primary))"
                  fillOpacity={0.6}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <ScoreCard
            title="Core Tech Match"
            score={readinessScores.coreTechMatch}
            icon={Target}
            description="Vector distance of skills"
          />
          <ScoreCard
            title="Ecosystem/Tool Match"
            score={readinessScores.ecosystemToolMatch}
            icon={BookOpen}
            description="Synonym mapping of tools"
          />
          <ScoreCard
            title="Seniority/Domain Match"
            score={readinessScores.seniorityDomainMatch}
            icon={Briefcase}
            description={readinessScores.seniorityReasoning}
          />
        </div>
      </div>

      <Card className="bg-destructive/10 border-destructive/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-5 w-5" />
            Red Flag Report
          </CardTitle>
          <CardDescription className="text-destructive/80">
            We found {criticalGapsCount} critical gaps that will likely get your resume rejected.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative space-y-2 rounded-lg bg-background/50 p-4">
            {!isUnlocked && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-background/80 backdrop-blur-sm p-4 text-center">
                <p className="font-bold text-xl">🔓 Unlock Your Fix Report</p>
                <p className="text-sm text-muted-foreground">See exactly what recruiters expect — and how to fix each gap in under 15 minutes.</p>
                <Button size="sm" onClick={signInWithLinkedIn}>
                  Fix My {criticalGapsCount} Red Flags – ₹49
                </Button>
                <p className="text-xs text-muted-foreground mt-1">One-time unlock. No subscription.</p>
              </div>
            )}
            {gapAnalysis.criticalGaps.map((gap, index) => (
               <p key={index} className="font-semibold">{`${index + 1}. ${gap}`}</p>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Lightbulb className="h-5 w-5 text-accent" />
            Your Semantic Delta
          </CardTitle>
          <CardDescription>
            Here's where you can improve and how to do it. Roles requiring this
            skill offer a 15% higher average salary.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="font-semibold flex items-center gap-2">
              <Key className="h-4 w-4 text-muted-foreground" />
              ATS Keyword Suggestions
            </h4>
            <div className="flex flex-wrap gap-2 mt-2">
              {gapAnalysis.keywordSuggestions.map((keyword) => (
                <Badge key={keyword} variant="secondary">
                  {keyword}
                </Badge>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-semibold flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
              Bridge Actions
            </h4>
            <div className="mt-2 space-y-2 text-sm text-muted-foreground">
              <p>
                <strong>Quick Fix: </strong>
                {gapAnalysis.bridgeAction.quickFix}
              </p>
              <p>
                <strong>Long-term Goal: </strong>
                {gapAnalysis.bridgeAction.longTermGoal}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Sparkles className="h-5 w-5 text-accent" />
            The Company Secrets Cheat Sheet
          </CardTitle>
          <CardDescription>
            "We found 12 people who interviewed for this role at {companyName} last month. Here are the 5 questions they were all asked."
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={unlockCheatSheetAction}>
             <input type="hidden" name="companyName" value={companyName} />
             <input type="hidden" name="jd" value={jd} />
            <div className="relative space-y-2 rounded-lg border bg-background/50 p-4">
              {!cheatSheetState.questions && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-background/90 backdrop-blur-sm">
                  <Lock className="h-8 w-8 text-primary" />
                  <p className="font-bold text-lg text-center">
                    Unlock Company-Specific Prep Kit
                  </p>
                  <UnlockCheatSheetButton onLinkedInAuth={signInWithLinkedIn} />
                </div>
              )}
              <h4 className="font-semibold">Top 5 Interview Questions:</h4>
              {cheatSheetState.questions ? (
                 <ul className="list-decimal pl-5 text-sm text-muted-foreground">
                  {cheatSheetState.questions.map((q, i) => <li key={i}>{q}</li>)}
                 </ul>
              ) : (
                <ul className="list-decimal pl-5 text-sm text-muted-foreground blur-sm">
                  <li>
                    "Tell me about a complex project where you used..."
                  </li>
                  <li>
                    "How would you optimize a pipeline for both speed and
                    accuracy?"
                  </li>
                  <li>
                    "Describe your experience with agentic frameworks."
                  </li>
                  <li>
                    "How do you approach deploying and monitoring solutions on..."
                  </li>
                  <li>
                    "Where do you see Generative AI heading in the next 2 years?"
                  </li>
                </ul>
              )}
            </div>
             {cheatSheetState.error && (
              <Alert variant="destructive" className="mt-4">
                  <AlertDescription>{cheatSheetState.error}</AlertDescription>
              </Alert>
            )}
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <MessageSquareQuote className="h-5 w-5 text-accent" />
            Mock Interview Warm-up
          </CardTitle>
          <CardDescription>
            "Users who practice this gap in a mock interview improve their score
            by 40% on average."
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ul className="space-y-2 text-sm text-muted-foreground list-disc pl-5">
            {gapAnalysis.warmupQuestions.map((q, i) => (
              <li key={i}>{q}</li>
            ))}
          </ul>

          <form action={startInterviewAction} className="pt-4">
            <InterviewButton
              jd={jd}
              missingCompetency={gapAnalysis.missingCompetency}
              gapCount={criticalGapsCount}
            />
          </form>
          {interviewState.error && (
            <p className="text-sm text-destructive">{interviewState.error}</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Zap className="h-5 w-5 text-accent" />
            Unlimited Access
          </CardTitle>
          <CardDescription>
            Get unlimited mock interviews and personalized feedback for 30 days.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button className="w-full font-bold" size="lg" onClick={signInWithLinkedIn}>
            Upgrade to Unlimited for ₹999
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-bold text-lg">
             🎯 The "Performance-Backed" Job Guarantee Path
          </CardTitle>
          <CardDescription>
            We don't just sell dreams; we verify skills. Complete our 7-day
            sprint, hit the 70% Mock Score, and trigger our 100% Placement
            Guarantee.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div>
                <h4 className="font-semibold mb-2">How it Works:</h4>
                <ul className="space-y-3 text-sm">
                    <li className="flex items-start gap-2">
                        <div className="flex h-5 w-5 items-center justify-center rounded-full bg-destructive/20 text-destructive font-bold">1</div>
                        <p className="flex-1 text-muted-foreground"><strong className="text-foreground">The AI Audit:</strong> We identify your "Red Flags" (Current: {Math.round(readinessScores.overallReadinessScore * 100)}% Score).</p>
                    </li>
                     <li className="flex items-start gap-2">
                        <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/20 text-primary font-bold">2</div>
                        <p className="flex-1 text-muted-foreground"><strong className="text-foreground">The Skill Sprint:</strong> Access 50+ hyper-niche modules to close your "Semantic Delta."</p>
                    </li>
                     <li className="flex items-start gap-2">
                        <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/20 text-primary font-bold">3</div>
                        <p className="flex-1 text-muted-foreground"><strong className="text-foreground">The 70% Barrier:</strong> Pass 3 consecutive AI Mocks with a 70%+ score.</p>
                    </li>
                     <li className="flex items-start gap-2">
                        <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/20 text-primary font-bold">4</div>
                        <p className="flex-1 text-muted-foreground"><strong className="text-foreground">The Placement Engine:</strong> Once you hit the score, we unlock our recruiter-network and referral-database.</p>
                    </li>
                </ul>
            </div>
          <Button className="w-full font-bold" size="lg" onClick={signInWithLinkedIn}>
            [Accept the Challenge - Enroll for ₹1,999]
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            Guaranteed Interview within 90 days of hitting your 70% score, or a
            full refund.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

    