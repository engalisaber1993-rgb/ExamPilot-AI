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
  Layers,
  RotateCcw,
} from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { WidgetId } from "@/types/dashboard/enums";
import type {
  TodaysMissionWidgetData,
  TodaysFlashcardsWidgetData,
  TodaysQuestionsWidgetData,
  TodaysReviewsWidgetData,
} from "@/types/dashboard";
import { WidgetShell } from "../widget-shell";
import { staggerContainer, staggerItem } from "../../../lib/motion";

export function TodaysMissionWidget() {
  return (
    <WidgetShell
      widgetId={WidgetId.TODAYS_MISSION}
      title="Today's Mission"
      variant="elevated"
      hover
      className="h-full border-amber-500/10"
      emptyMessage="No missions today — open the study planner."
    >
      {(data: TodaysMissionWidgetData) => (
        <div>
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {data.completedCount} of {data.totalCount} objectives done
            </p>
            <div className="rounded-full border border-amber-500/25 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300">
              +{data.xpEarned} XP
            </div>
          </div>

          <div className="mb-6 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Progress</span>
              <span className="font-semibold tabular-nums">{data.progress}%</span>
            </div>
            <Progress value={data.progress} className="h-2 bg-white/[0.06]" />
          </div>

          <div className="mb-6 grid grid-cols-3 gap-2">
            {[
              { icon: BookOpen, label: "Lessons", value: data.lessonCount },
              { icon: PenLine, label: "Questions", value: data.practiceQuestions },
              { icon: Clock, label: "Time", value: `${Math.floor(data.totalMinutes / 60)}h ${data.totalMinutes % 60}m` },
            ].map((s) => (
              <div key={s.label} className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-3 text-center">
                <s.icon className="mx-auto mb-1.5 h-4 w-4 text-muted-foreground" />
                <p className="text-base font-semibold tabular-nums">{s.value}</p>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>

          <motion.ul variants={staggerContainer} initial="hidden" animate="visible" className="mb-6 space-y-2">
            {data.tasks.map((item, i) => (
              <motion.li key={item.id} variants={staggerItem} className="flex items-center gap-3 rounded-xl border border-white/[0.05] bg-white/[0.02] p-3">
                {item.completed ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                ) : (
                  <Circle className="h-5 w-5 shrink-0 text-muted-foreground/40" />
                )}
                <div className="min-w-0 flex-1">
                  <p className={cn("truncate text-sm font-medium", item.completed && "text-muted-foreground line-through")}>
                    {item.title}
                  </p>
                  <p className="text-xs text-muted-foreground">{item.topic} · {item.duration}m</p>
                </div>
                {!item.completed && i === 0 && (
                  <span className="shrink-0 rounded-md bg-primary/15 px-2 py-0.5 text-[10px] font-medium text-primary">Next</span>
                )}
              </motion.li>
            ))}
          </motion.ul>

          <Button asChild className="group h-11 w-full rounded-xl" size="lg">
            <Link href={ROUTES.study}>
              Start mission
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </Button>
        </div>
      )}
    </WidgetShell>
  );
}

export function TodaysFlashcardsWidget() {
  return (
    <WidgetShell
      widgetId={WidgetId.TODAYS_FLASHCARDS}
      title="Today's Flashcards"
      emptyMessage="No flashcards due today."
    >
      {(data: TodaysFlashcardsWidgetData) => (
        <div className="space-y-3">
          <div className="flex gap-4 text-sm text-muted-foreground">
            <span><Layers className="mr-1 inline h-3.5 w-3.5" />{data.dueCount} due</span>
            <span>{data.masteredCount} mastered</span>
          </div>
          {data.cards.slice(0, 4).map((card) => (
            <div key={card.id} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <p className="text-sm font-medium">{card.front}</p>
              <p className="mt-1 text-xs text-muted-foreground">{card.topic} · {card.domain}</p>
            </div>
          ))}
          <Button asChild variant="outline" size="sm" className="w-full">
            <Link href={ROUTES.flashcards}>Review flashcards</Link>
          </Button>
        </div>
      )}
    </WidgetShell>
  );
}

export function TodaysQuestionsWidget() {
  return (
    <WidgetShell
      widgetId={WidgetId.TODAYS_QUESTIONS}
      title="Today's Questions"
      emptyMessage="No practice questions scheduled today."
    >
      {(data: TodaysQuestionsWidgetData) => (
        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">{data.completedCount}/{data.totalCount} completed</span>
            <span className="font-medium text-emerald-400">{data.accuracy}% accuracy</span>
          </div>
          {data.questions.slice(0, 4).map((q) => (
            <div key={q.id} className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <PenLine className="h-4 w-4 shrink-0 text-muted-foreground" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{q.title}</p>
                <p className="text-xs text-muted-foreground">{q.topic}</p>
              </div>
            </div>
          ))}
          <Button asChild variant="outline" size="sm" className="w-full">
            <Link href={ROUTES.practice}>Start practice</Link>
          </Button>
        </div>
      )}
    </WidgetShell>
  );
}

export function TodaysReviewsWidget() {
  return (
    <WidgetShell
      widgetId={WidgetId.TODAYS_REVIEWS}
      title="Today's Reviews"
      emptyMessage="No reviews scheduled today."
    >
      {(data: TodaysReviewsWidgetData) => (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">{data.completedCount}/{data.totalCount} completed</p>
          {data.reviews.slice(0, 4).map((r) => (
            <div key={r.id} className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <RotateCcw className="h-4 w-4 shrink-0 text-muted-foreground" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{r.title}</p>
                <p className="text-xs text-muted-foreground">{r.topic}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </WidgetShell>
  );
}
