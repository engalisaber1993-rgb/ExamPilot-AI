"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { BookOpen, PenLine, Clock, CheckCircle2 } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { AnimatedGlassCard } from "./animated-glass-card";
import { SectionHeader } from "./section-header";
import {
  getTodaysPlanMetrics,
  getTodaysStudyPlan,
} from "../lib/dashboard-metrics";
import { staggerContainer, staggerItem } from "../lib/motion";

export function TodaysStudyPlan() {
  const todaysItems = getTodaysStudyPlan();
  const metrics = getTodaysPlanMetrics(todaysItems);

  const statTiles = [
    {
      icon: BookOpen,
      label: "Lessons",
      value: metrics.lessonCount,
      color: "text-blue-400 bg-blue-500/10",
    },
    {
      icon: PenLine,
      label: "Practice Questions",
      value: metrics.practiceQuestions,
      color: "text-violet-400 bg-violet-500/10",
    },
    {
      icon: Clock,
      label: "Estimated Time",
      value: `${Math.floor(metrics.totalMinutes / 60)}h ${metrics.totalMinutes % 60}m`,
      color: "text-amber-400 bg-amber-500/10",
    },
  ];

  return (
    <AnimatedGlassCard delay={0.05}>
      <SectionHeader
        title="Today's Study Plan"
        description={`${metrics.completedCount} of ${metrics.totalCount} tasks completed`}
        icon={CheckCircle2}
        action={
          <Button variant="ghost" size="sm" asChild>
            <Link href={ROUTES.studyPlanner}>Full Planner</Link>
          </Button>
        }
      />

      <div className="mb-6 space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Daily Progress</span>
          <span className="font-semibold text-primary">{metrics.progress}%</span>
        </div>
        <Progress value={metrics.progress} className="h-2.5" />
      </div>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="mb-6 grid grid-cols-3 gap-3"
      >
        {statTiles.map((tile) => (
          <motion.div
            key={tile.label}
            variants={staggerItem}
            className="rounded-lg border border-white/10 bg-white/5 p-3 text-center backdrop-blur-sm"
          >
            <div
              className={`mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-lg ${tile.color}`}
            >
              <tile.icon className="h-4 w-4" />
            </div>
            <p className="text-lg font-bold">{tile.value}</p>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
              {tile.label}
            </p>
          </motion.div>
        ))}
      </motion.div>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="space-y-2"
      >
        {todaysItems.length > 0 ? (
          todaysItems.map((item) => {
            const time = new Date(item.scheduledAt).toLocaleTimeString("en-US", {
              hour: "numeric",
              minute: "2-digit",
            });

            return (
              <motion.div
                key={item.id}
                variants={staggerItem}
                className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/5 p-3 backdrop-blur-sm"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-sm font-bold text-primary">
                  {time.replace(/\s/g, "")}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{item.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.topic} · {item.duration} min
                  </p>
                </div>
                {item.completed && (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                )}
              </motion.div>
            );
          })
        ) : (
          <p className="py-4 text-center text-sm text-muted-foreground">
            No sessions scheduled for today. Check your study planner.
          </p>
        )}
      </motion.div>
    </AnimatedGlassCard>
  );
}
