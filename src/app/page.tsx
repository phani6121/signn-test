
"use client";

import { useState } from "react";
import { ArrowRight, BarChart, ShieldCheck, Target, Zap } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import Header from "@/components/app/header";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function SalaryCalculator() {
  const [currentSalary, setCurrentSalary] = useState(1000000);
  const targetSalary = currentSalary * 1.6;

  const formatSalary = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <Card className="w-full max-w-lg mx-auto shadow-lg">
      <CardContent className="p-6 space-y-4">
        <div className="space-y-2">
          <Label htmlFor="current-salary">Enter Your Current Salary (LPA)</Label>
          <Input
            id="current-salary"
            type="number"
            value={currentSalary}
            onChange={(e) => setCurrentSalary(Number(e.target.value))}
            className="text-base"
            placeholder="e.g., 1000000"
          />
        </div>
        <div className="space-y-2">
          <Label>Your Potential Target Salary</Label>
          <div className="relative h-10 w-full rounded-full bg-secondary overflow-hidden">
            <div
              className="absolute h-full bg-primary transition-all duration-500"
              style={{ width: `100%` }}
            ></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <p className="font-bold text-lg text-primary-foreground">
                {formatSalary(targetSalary)}
              </p>
            </div>
          </div>
          <p className="text-xs text-center text-muted-foreground">
            With a 70% Signn.co Score, your target salary could be much higher.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative flex flex-col items-center justify-center py-20 md:py-32 text-center">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-background -z-10"></div>
          <div className="absolute inset-0 bg-[url('/grid.svg')] bg-repeat -z-10 opacity-[0.05]"></div>
          <div className="relative z-10 max-w-4xl mx-auto px-4">
            <div className="space-y-6">
              <h1 className="font-headline text-4xl md:text-6xl font-bold tracking-tighter">
                Stop Guessing. <br />
                <span className="text-primary">Start Winning.</span>
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto">
                <strong>Signn</strong> is an AI Job-Readiness Engine that tells you what recruiters see — before they reject you.
              </p>
              <div className="flex justify-center gap-4">
                <Button asChild size="lg" className="font-bold text-lg px-8 py-6">
                  <Link href="/analyze">
                    Show me why recruiters reject me <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">
                Get your Readiness Score & Potential Salary Hike in 30 seconds.
              </p>
              <p className="text-xs text-muted-foreground">
                No credit card required. Your data is encrypted and private.
              </p>
            </div>
          </div>
        </section>

        {/* Loss Aversion Section */}
        <section className="py-16 md:py-24 bg-secondary">
          <div className="mx-auto max-w-5xl px-4">
            <div className="text-center space-y-4 mb-12">
              <h2 className="font-headline text-3xl md:text-4xl font-bold tracking-tight">
                Why Your Current Strategy is Failing
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                The 2025/26 job market is different. Generic advice won't cut it.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
              <div className="space-y-3">
                <div className="flex justify-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                    <Zap className="h-6 w-6" />
                  </div>
                </div>
                <h3 className="font-semibold text-lg">ATS Filtration</h3>
                <p className="text-muted-foreground">
                  75% of resumes are never seen by a human, filtered out by automated systems.
                </p>
              </div>
              <div className="space-y-3">
                 <div className="flex justify-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                    <ShieldCheck className="h-6 w-6" />
                  </div>
                </div>
                <h3 className="font-semibold text-lg">The ChatGPT Trap</h3>
                <p className="text-muted-foreground">
                  Generic AI-generated answers are now easily flagged by sophisticated HR shields.
                </p>
              </div>
              <div className="space-y-3">
                 <div className="flex justify-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                    <BarChart className="h-6 w-6" />
                  </div>
                </div>
                <h3 className="font-semibold text-lg">The Skill Tax</h3>
                <p className="text-muted-foreground">
                  You are likely being underpaid by 30% because your resume doesn't signal "Expertise" to AI filters.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Interview Outcome Insurance Section */}
        <section className="py-16 md:py-24">
           <div className="mx-auto max-w-5xl px-4">
              <div className="text-center space-y-4 mb-12">
                <h2 className="font-headline text-3xl md:text-4xl font-bold tracking-tight">
                  Secure Your Future with Interview Outcome Insurance
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <Card className="p-6 space-y-3 shadow-md hover:shadow-xl transition-shadow">
                   <h3 className="font-semibold text-lg">70% Mastery Hurdle</h3>
                   <p className="text-muted-foreground text-sm">We don't just "prep" you; we certify you. Reach our 70% mock interview threshold to qualify.</p>
                </Card>
                 <Card className="p-6 space-y-3 shadow-md hover:shadow-xl transition-shadow">
                   <h3 className="font-semibold text-lg">Direct Referral Engine</h3>
                   <p className="text-muted-foreground text-sm">Once certified, your profile is pushed to our network of 50+ hiring partners.</p>
                </Card>
                 <Card className="p-6 space-y-3 shadow-md hover:shadow-xl transition-shadow">
                   <h3 className="font-semibold text-lg">The Zero-Risk Promise</h3>
                   <p className="text-muted-foreground text-sm">If you hit the 70% mark and don't get an interview within 90 days, we refund your premium. No questions asked.</p>
                </Card>
              </div>
           </div>
        </section>

        {/* Interactive Salary Hike Calculator */}
        <section className="py-16 md:py-24 bg-secondary">
           <div className="mx-auto max-w-5xl px-4">
              <div className="text-center space-y-4 mb-12">
                <h2 className="font-headline text-3xl md:text-4xl font-bold tracking-tight">
                  Calculate Your Potential Salary Hike
                </h2>
              </div>
              <SalaryCalculator />
            </div>
        </section>

        {/* Final CTA Section */}
        <section className="py-20 md:py-32">
          <div className="mx-auto max-w-3xl px-4 text-center">
            <h2 className="font-headline text-3xl md:text-4xl font-bold tracking-tight">
              Ready to stop being a "Candidate" and start being "Verified"?
            </h2>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
               <Button asChild size="lg" className="font-bold text-lg w-full sm:w-auto">
                  <Link href="/analyze">Get Started - Free Audit</Link>
                </Button>
                <Button variant="link" asChild>
                  <Link href="#">Learn how our Insurance policy works</Link>
                </Button>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">No credit card required. Your data is always private.</p>
          </div>
        </section>
      </main>
      <footer className="py-8 text-center text-sm text-muted-foreground space-y-2">
        <p>A product by DeployH ai Technologies Pvt Ltd.</p>
        <div className="flex justify-center gap-4">
            <Link href="/privacy-policy" className="underline hover:text-foreground">
                Privacy Policy
            </Link>
            <Link href="/terms-and-conditions" className="underline hover:text-foreground">
                Terms & Conditions
            </Link>
        </div>
      </footer>
    </div>
  );
}

    