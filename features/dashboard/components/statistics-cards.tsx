"use client";

import { motion } from "framer-motion";
import {
  BookOpen,
  Clock,
  Target,
  Flame,
  Zap,
} from "lucide-react";
import { cfmService } from "@/services/certifications/cfm";
import { AnimatedGlassCard } from "./animated-glass-card";
import { SectionHeader } from "./section-header";
import { StatCard } from "./stat-card";
import { getAccuracy, getXpEarned } from "../lib/dashboard-metrics";
import { staggerContainer } from "../lib/motion";

export function StatisticsCards() {
  const stats = cfmService.getDashboardStats();
  const accuracy = getAccuracy();
  const xpEarned = getXpEarned();

  const cards = [
    {
      label: "Questions Solved",
      value: stats.questionsAnswered.toLocaleString(),
      icon: BookOpen,
      iconClassName: "text-blue-400 bg-blue-500/10",
    },
    {
      label: "Study Hours",
      value: `${stats.totalStudyHours}h`,
      icon: Clock,
      iconClassName: "text-violet-400 bg-violet-500/10",
      trend: `${stats.weeklyCompletedHours}/${stats.weeklyGoalHours}h this week`,
    },
    {
      label: "Accuracy",
      value: `${accuracy}%`,
      icon: Target,
      iconClassName: "text-emerald-400 bg-emerald-500/10",
    },
    {
      label: "Current Streak",
      value: `${stats.studyStreak} days`,
      icon: Flame,
      iconClassName: "text-orange-400 bg-orange-500/10",
      trend: `Best: ${stats.longestStreak} days`,
    },
    {
      label: "XP Earned",
      value: xpEarned.toLocaleString(),
      icon: Zap,
      iconClassName: "text-amber-400 bg-amber-500/10",
    },
  ];

  return (
    <AnimatedGlassCard>
      <SectionHeader
        title="Your Statistics"
        description="Track your learning momentum at a glance"
      />
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-20px" }}
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
      >
        {cards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </motion.div>
    </AnimatedGlassCard>
  );
}
