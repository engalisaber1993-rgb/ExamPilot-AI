"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Sparkles,
  Calendar,
  Target,
  TrendingUp,
  ArrowRight,
} from "lucide-react";
import { cfmService } from "@/services/certifications/cfm";
import { ROUTES } from "@/constants/routes";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  formatExamDate,
  getDaysUntilExam,
  getPassProbability,
} from "../lib/dashboard-metrics";
import { fadeInUp, staggerContainer, staggerItem } from "../lib/motion";

export function HeroSection() {
  const userProfile = cfmService.getUserProfile();
  const stats = cfmService.getDashboardStats();
  const daysUntilExam = getDaysUntilExam(userProfile.examDate);
  const passProbability = getPassProbability(
    stats.readinessScore,
    stats.readinessTrend
  );
  const firstName = userProfile.name.split(" ")[0];

  const circumference = 2 * Math.PI * 52;
  const strokeDashoffset =
    circumference - (stats.readinessScore / 100) * circumference;

  return (
    <motion.div
      variants={fadeInUp}
      initial="hidden"
      animate="visible"
      className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-primary/10 via-white/5 to-violet-500/10 p-6 shadow-xl backdrop-blur-xl sm:p-8"
    >
      <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -left-20 h-48 w-48 rounded-full bg-violet-500/15 blur-3xl" />

      <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
        <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-4">
          <motion.div variants={staggerItem}>
            <Badge variant="secondary" className="gap-1.5 border-white/10 bg-white/10 backdrop-blur-sm">
              <Sparkles className="h-3 w-3 text-primary" />
              AI-Powered Learning
            </Badge>
          </motion.div>

          <motion.div variants={staggerItem} className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Welcome back, {firstName}
            </h1>
            <p className="max-w-xl text-muted-foreground">
              Your personalized path to{" "}
              <span className="font-medium text-foreground">
                {userProfile.certification}
              </span>{" "}
              — stay focused and let AI guide your next move.
            </p>
          </motion.div>

          <motion.div
            variants={staggerItem}
            className="flex flex-wrap gap-3"
          >
            <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 backdrop-blur-sm">
              <Calendar className="h-4 w-4 text-primary" />
              <div className="text-sm">
                <span className="text-muted-foreground">Exam in </span>
                <span className="font-bold text-primary">{daysUntilExam} days</span>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 backdrop-blur-sm">
              <Calendar className="h-4 w-4 text-violet-400" />
              <span className="text-sm text-muted-foreground">
                {formatExamDate(userProfile.examDate)}
              </span>
            </div>
          </motion.div>

          <motion.div variants={staggerItem}>
            <Button asChild size="lg" className="group gap-2 shadow-lg shadow-primary/25">
              <Link href={ROUTES.study}>
                Continue Studying
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </Button>
          </motion.div>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="flex flex-wrap items-center justify-center gap-6 lg:justify-end"
        >
          <motion.div
            variants={staggerItem}
            className="flex flex-col items-center rounded-xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm"
          >
            <div className="relative">
              <svg width="128" height="128" className="-rotate-90">
                <circle
                  cx="64"
                  cy="64"
                  r="52"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  className="text-white/10"
                />
                <motion.circle
                  cx="64"
                  cy="64"
                  r="52"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  initial={{ strokeDashoffset: circumference }}
                  animate={{ strokeDashoffset }}
                  transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
                  className="text-primary"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold">{stats.readinessScore}</span>
                <span className="text-xs text-muted-foreground">Readiness</span>
              </div>
            </div>
            <Badge variant="success" className="mt-3 gap-1">
              <TrendingUp className="h-3 w-3" />+{stats.readinessTrend}% this week
            </Badge>
          </motion.div>

          <motion.div
            variants={staggerItem}
            className="flex flex-col items-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-5 backdrop-blur-sm"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20">
              <Target className="h-8 w-8 text-emerald-400" />
            </div>
            <p className="mt-3 text-3xl font-bold text-emerald-400">{passProbability}%</p>
            <p className="text-xs text-muted-foreground">Pass Probability</p>
            <p className="mt-1 text-[10px] text-muted-foreground">Target: 85%+</p>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
}
