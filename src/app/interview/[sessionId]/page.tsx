import { ArrowLeft, Send } from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Header from "@/components/app/header";

export default function InterviewPage({
  params,
}: {
  params: { sessionId: string };
}) {
  return (
    <div className="flex h-screen flex-col">
      <Header />
      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="border-b p-4">
          <Button variant="ghost" asChild>
            <Link href="/analyze">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Analysis
            </Link>
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">
          <div className="mx-auto max-w-3xl space-y-6">
            <div className="flex items-start gap-4">
              <Avatar>
                <AvatarImage src="https://picsum.photos/seed/ai-avatar/40/40" />
                <AvatarFallback>AI</AvatarFallback>
              </Avatar>
              <div className="rounded-lg bg-card p-4 shadow-sm">
                <p className="font-semibold">AI Interviewer</p>
                <p className="text-sm">
                  Welcome to your mock interview! I've reviewed your resume against the
                  job description and we'll focus on a few key areas today.
                  Let's start with your experience in...
                </p>
              </div>
            </div>

            <div className="flex items-start justify-end gap-4">
              <div className="rounded-lg bg-primary p-4 text-primary-foreground shadow-sm">
                <p className="font-semibold">You</p>
                <p className="text-sm">
                  Sounds great. I'm ready to begin.
                </p>
              </div>
               <Avatar>
                <AvatarFallback>U</AvatarFallback>
              </Avatar>
            </div>
             <div className="flex items-start gap-4">
              <Avatar>
                <AvatarImage src="https://picsum.photos/seed/ai-avatar/40/40" />
                <AvatarFallback>AI</AvatarFallback>
              </Avatar>
              <div className="rounded-lg bg-card p-4 shadow-sm">
                <p className="font-semibold">AI Interviewer</p>
                <p className="text-sm">
                  Excellent. Tell me about a project where you had to implement a real-time data processing pipeline. What challenges did you face?
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="border-t bg-background p-4">
          <div className="relative mx-auto max-w-3xl">
            <Input
              placeholder="Type your response..."
              className="pr-12"
            />
            <Button
              type="submit"
              size="icon"
              className="absolute right-1 top-1/2 -translate-y-1/2"
              variant="ghost"
            >
              <Send className="h-5 w-5" />
              <span className="sr-only">Send</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
