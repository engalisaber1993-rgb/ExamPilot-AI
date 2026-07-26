"use client";

import { motion } from "framer-motion";
import { BookOpen, Clock, Flame, Target, Zap } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cfmService } from "@/services/certifications/cfm";
import { cn } from "@/lib/utils";
import { getAccuracy, getXpEarned } from "../../lib/dashboard-metrics";
import { AnimatedCounter } from "./animated-counter";
import { GlassPanel } from "./glass-panel";
import { staggerContainer, staggerItem } from "../../lib/motion";

type Stat = {
  label: string;
  value: number;
  suffix?: string;
  icon: LucideIcon;
  accent: string;
  sub?: string;
};

export function AnimatedStatisticsV2() {
  const stats = cfmService.getDashboardStats();
  const accuracy = getAccuracy();
  const xp = getXpEarned();

  const items: Stat[] = [
    { label: "Questions", value: stats.questionsAnswered, icon: BookOpen, accent: "text-sky-400" },
    {
      label: "Study hours",
      value: stats.totalStudyHours,
      suffix: "h",
      icon: Clock,
      accent: "text-violet-400",
      sub: `${stats.weeklyCompletedHours}/${stats.weeklyGoalHours}h this week`,
    },
    { label: "Accuracy", value: accuracy, suffix: "%", icon: Target, accent: "text-emerald-400" },
    {
      label: "Streak",
      value: stats.studyStreak,
      suffix: "d",
      icon: Flame,
      accent: "text-orange-400",
      sub: `Best ${stats.longestStreak}d`,
    },
    { label: "XP", value: xp, icon: Zap, accent: "text-amber-400" },
  ];

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
    >
      {items.map((item) => (
        <motion.div key={item.label} variants={staggerItem}>
          <GlassPanel hover padding="sm" className="h-full">
            <div className="flex items-start justify-between gap-2">
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                {item.label}
              </p>
              <item.icon className={cn("h-4 w-4 shrink-0", item.accent)} />
            </div>
            <p className="mt-3 text-3xl font-semibold tracking-tight tabular-nums">
              <AnimatedCounter value={item.value} suffix={item.suffix ?? ""} />
            </p>
            {item.sub && (
              <p className="mt-1 text-xs text-muted-foreground">{item.sub}</p>
            )}
          </GlassPanel>
        </motion.div>
      ))}
    </motion.div>
  );
}
