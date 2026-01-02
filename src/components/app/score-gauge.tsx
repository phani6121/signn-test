
"use client";

import { useEffect, useState } from "react";

export default function ScoreGauge({ score }: { score: number }) {
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    // Animate score from 0 to target score
    const targetPercentage = Math.round(score * 100);
    let start = 0;
    const duration = 1000;
    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsedTime = currentTime - startTime;
      const progress = Math.min(elapsedTime / duration, 1);
      const currentScore = Math.floor(progress * targetPercentage);
      setDisplayScore(currentScore);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [score]);

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (displayScore / 100) * circumference;
  const targetOffset = circumference - (80 / 100) * circumference;

  let strokeColor = "hsl(var(--primary))";
  if (displayScore < 50) {
    strokeColor = "hsl(var(--destructive))";
  } else if (displayScore < 75) {
    strokeColor = "hsl(var(--chart-4))";
  }

  return (
    <div className="relative h-40 w-40">
      <svg
        className="h-full w-full"
        viewBox="0 0 120 120"
      >
        <circle
          className="text-muted/20"
          strokeWidth="10"
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx="60"
          cy="60"
        />
        {/* Target Zone */}
         <circle
          strokeWidth="10"
          strokeDasharray={`${circumference * 0.2} ${circumference * 0.8}`}
          strokeDashoffset={targetOffset}
          strokeLinecap="round"
          stroke="hsl(var(--primary) / 0.2)"
          fill="transparent"
          r={radius}
          cx="60"
          cy="60"
          transform="rotate(-90 60 60)"
        />
        {/* Actual Score */}
        <circle
          strokeWidth="10"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          stroke={strokeColor}
          fill="transparent"
          r={radius}
          cx="60"
          cy="60"
          transform="rotate(-90 60 60)"
          className="transition-all duration-300"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-headline text-4xl font-bold text-foreground">
          {displayScore}
          <span className="text-2xl">%</span>
        </span>
      </div>
    </div>
  );
}
