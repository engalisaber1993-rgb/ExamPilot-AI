"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type CountdownRingProps = {
  days: number;
  examDate: string;
  size?: number;
  className?: string;
};

/** Large circular countdown ring for days until exam. */
export function CountdownRing({
  days,
  examDate,
  size = 220,
  className,
}: CountdownRingProps) {
  const strokeWidth = 10;
  const radius = (size - strokeWidth * 2) / 2 - 4;
  const circumference = 2 * Math.PI * radius;
  const maxDays = 365;
  const progress = Math.min(days / maxDays, 1);
  const strokeDashoffset = circumference - progress * circumference;

  const formattedDate = new Date(examDate).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const center = size / 2;

  return (
    <div className={cn("flex flex-col items-center", className)}>
      <div className="relative" style={{ width: size, height: size }}>
        <div
          className="absolute inset-4 rounded-full bg-gradient-to-br from-primary/20 to-violet-500/10 blur-xl"
          aria-hidden
        />
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-white/[0.06]"
          />
          <motion.circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="url(#countdownGradient)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
          />
          <defs>
            <linearGradient id="countdownGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#818cf8" />
              <stop offset="50%" stopColor="#a78bfa" />
              <stop offset="100%" stopColor="#c084fc" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="text-5xl font-bold tracking-tight sm:text-6xl"
          >
            {days}
          </motion.span>
          <span className="mt-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Days Left
          </span>
        </div>
      </div>
      <p className="mt-3 text-center text-sm text-muted-foreground">
        Exam on{" "}
        <span className="font-medium text-foreground">{formattedDate}</span>
      </p>
    </div>
  );
}
