"use client";

import { motion } from "framer-motion";
import { CalendarDays } from "lucide-react";
import { cn } from "@/lib/utils";

type MetricCountdownProps = {
  days: number;
  examDate: string;
  className?: string;
};

export function MetricCountdown({ days, examDate, className }: MetricCountdownProps) {
  const size = 280;
  const stroke = 6;
  const radius = (size - stroke * 2) / 2 - 8;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(days / 365, 1);
  const offset = circumference - progress * circumference;
  const center = size / 2;

  const formatted = new Date(examDate).toLocaleDateString("en-US", {
    weekday: "short",
    month: "long",
    day: "numeric",
  });

  return (
    <div className={cn("flex flex-col items-center", className)}>
      <div className="relative" style={{ width: size, height: size }}>
        <div className="absolute inset-6 rounded-full bg-indigo-500/10 blur-3xl" aria-hidden />
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={stroke}
            className="text-white/[0.06]"
          />
          <motion.circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="url(#countdownArc)"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 2, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
          />
          <defs>
            <linearGradient id="countdownArc" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#a5b4fc" />
              <stop offset="100%" stopColor="#c4b5fd" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="font-mono text-7xl font-light tracking-tighter tabular-nums sm:text-8xl"
          >
            {days}
          </motion.span>
          <span className="mt-1 text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
            days to exam
          </span>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
        <CalendarDays className="h-4 w-4 text-indigo-400" />
        <span>{formatted}</span>
      </div>
    </div>
  );
}
