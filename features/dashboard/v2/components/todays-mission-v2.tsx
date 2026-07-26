"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  PenLine,
  Target,
} from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  getTodaysPlanMetrics,
  getTodaysStudyPlan,
} from "../../lib/dashboard-metrics";
import { GlassPanel } from "./glass-panel";
import { staggerContainer, staggerItem } from "../../lib/motion";

export function TodaysMissionV2() {
  const items = getTodaysStudyPlan();
  const metrics = getTodaysPlanMetrics(items);
  const xp = metrics.practiceQuestions * 10 + metrics.lessonCount * 50;

  return (
    <GlassPanel variant="elevated" padding="md" hover className="h-full border-amber-500/10">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <Target className="h-4 w-4 text-amber-400" />
            <h2 className="text-lg font-semibold tracking-tight">Today&apos;s mission</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            {metrics.completedCount} of {metrics.totalCount} objectives done
          </p>
        </div>
        <div className="rounded-full border border-amber-500/25 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300">
          +{xp} XP
        </div>
      </div>

      <div className="mb-6 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Progress</span>
          <span className="font-semibold tabular-nums">{metrics.progress}%</span>
        </div>
        <Progress value={metrics.progress} className="h-2 bg-white/[0.06]" />
      </div>

      <div className="mb-6 grid grid-cols-3 gap-2">
        {[
          { icon: BookOpen, label: "Lessons", value: metrics.lessonCount },
          { icon: PenLine, label: "Questions", value: metrics.practiceQuestions },
          {
            icon: Clock,
            label: "Time",
            value: `${Math.floor(metrics.totalMinutes / 60)}h ${metrics.totalMinutes % 60}m`,
          },
        ].map((s) => (
          <div
            key={s.label}
            className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-3 text-center"
          >
            <s.icon className="mx-auto mb-1.5 h-4 w-4 text-muted-foreground" />
            <p className="text-base font-semibold tabular-nums">{s.value}</p>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      <motion.ul
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="mb-6 space-y-2"
      >
        {items.length > 0 ? (
          items.map((item, i) => {
            const time = new Date(item.scheduledAt).toLocaleTimeString("en-US", {
              hour: "numeric",
              minute: "2-digit",
            });
            return (
              <motion.li
                key={item.id}
                variants={staggerItem}
                className="flex items-center gap-3 rounded-xl border border-white/[0.05] bg-white/[0.02] p-3"
              >
                {item.completed ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                ) : (
                  <Circle className="h-5 w-5 shrink-0 text-muted-foreground/40" />
                )}
                <div className="min-w-0 flex-1">
                  <p
                    className={cn(
                      "truncate text-sm font-medium",
                      item.completed && "text-muted-foreground line-through"
                    )}
                  >
                    {item.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {item.topic} · {item.duration}m · {time}
                  </p>
                </div>
                {!item.completed && i === 0 && (
                  <span className="shrink-0 rounded-md bg-primary/15 px-2 py-0.5 text-[10px] font-medium text-primary">
                    Next
                  </span>
                )}
              </motion.li>
            );
          })
        ) : (
          <li className="py-8 text-center text-sm text-muted-foreground">
            No missions today — open the study planner.
          </li>
        )}
      </motion.ul>

      <Button asChild className="group h-11 w-full rounded-xl" size="lg">
        <Link href={ROUTES.study}>
          Start mission
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </Button>
    </GlassPanel>
  );
}
