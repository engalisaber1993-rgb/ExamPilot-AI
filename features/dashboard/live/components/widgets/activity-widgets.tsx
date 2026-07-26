"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  BookOpen,
  Bot,
  ClipboardList,
  PenLine,
  Upload,
  AlertCircle,
  Play,
  Target,
} from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { WidgetId } from "@/types/dashboard/enums";
import type {
  RecentActivityWidgetData,
  AchievementsWidgetData,
  StudyCalendarWidgetData,
  QuickActionsWidgetData,
  ContinueLearningWidgetData,
  ResumeMockExamWidgetData,
  ReviewWeakAreasWidgetData,
  AITutorWidgetData,
  UploadResourceWidgetData,
} from "@/types/dashboard";
import { WidgetShell } from "../widget-shell";
import { staggerContainer, staggerItem } from "../../../lib/motion";

const iconMap: Record<string, typeof BookOpen> = {
  book: BookOpen,
  pen: PenLine,
  clipboard: ClipboardList,
  bot: Bot,
  cards: BookOpen,
  chart: Target,
};

export function RecentActivityWidget() {
  return (
    <WidgetShell widgetId={WidgetId.RECENT_ACTIVITY} title="Recent Activity" hover emptyMessage="No recent activity.">
      {(data: RecentActivityWidgetData) => (
        <motion.ul variants={staggerContainer} initial="hidden" animate="visible" className="space-y-2">
          {data.activities.slice(0, 6).map((a) => (
            <motion.li key={a.id} variants={staggerItem} className="flex items-start gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <div className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-indigo-400" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{a.title}</p>
                <p className="text-xs text-muted-foreground">{a.description}</p>
                {a.xpEarned && <p className="mt-1 text-[10px] text-amber-400">+{a.xpEarned} XP</p>}
              </div>
            </motion.li>
          ))}
        </motion.ul>
      )}
    </WidgetShell>
  );
}

export function AchievementsWidget() {
  return (
    <WidgetShell widgetId={WidgetId.ACHIEVEMENTS} title="Achievements" variant="elevated">
      {(data: AchievementsWidgetData) => (
        <div>
          <p className="mb-4 text-sm text-muted-foreground">
            {data.unlockedCount} of {data.totalCount} unlocked
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {data.achievements.slice(0, 8).map((a) => (
              <div
                key={a.id}
                className={cn(
                  "rounded-xl border p-4 text-center",
                  a.unlocked ? "border-amber-500/20 bg-amber-500/5" : "border-white/[0.06] bg-white/[0.02] opacity-50"
                )}
              >
                <p className="text-2xl">{a.icon}</p>
                <p className="mt-2 text-xs font-medium">{a.title}</p>
              </div>
            ))}
          </div>
          <Button asChild variant="outline" size="sm" className="mt-4">
            <Link href={ROUTES.achievements}>View all achievements</Link>
          </Button>
        </div>
      )}
    </WidgetShell>
  );
}

export function StudyCalendarWidget() {
  return (
    <WidgetShell widgetId={WidgetId.STUDY_CALENDAR} title="Study Calendar" hover emptyMessage="No scheduled tasks.">
      {(data: StudyCalendarWidgetData) => (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">{data.currentMonth} · {data.totalScheduledTasks} tasks</p>
          <div className="grid grid-cols-7 gap-1">
            {data.days.slice(0, 14).map((day) => (
              <div
                key={day.date}
                className={cn(
                  "rounded-lg border p-2 text-center text-xs",
                  day.completedCount === day.taskCount && day.taskCount > 0
                    ? "border-emerald-500/20 bg-emerald-500/10"
                    : "border-white/[0.06] bg-white/[0.02]"
                )}
              >
                <p className="font-medium">{new Date(day.date).getDate()}</p>
                <p className="text-[10px] text-muted-foreground">{day.taskCount}t</p>
              </div>
            ))}
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href={ROUTES.studyPlanner}>Open planner</Link>
          </Button>
        </div>
      )}
    </WidgetShell>
  );
}

export function QuickActionsWidget() {
  return (
    <WidgetShell widgetId={WidgetId.QUICK_ACTIONS} title="Quick Actions" showLiveIndicator={false}>
      {(data: QuickActionsWidgetData) => (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {data.actions.map((action) => {
            const Icon = iconMap[action.icon] ?? BookOpen;
            return (
              <Link key={action.id} href={action.route} className="block">
                <motion.div
                  whileHover={{ y: -4 }}
                  className="group flex h-full flex-col rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4 transition-shadow hover:shadow-lg"
                >
                  <div className="mb-3 flex items-start justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-muted-foreground/30 group-hover:text-foreground" />
                  </div>
                  <p className="text-sm font-semibold">{action.label}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{action.description}</p>
                </motion.div>
              </Link>
            );
          })}
        </div>
      )}
    </WidgetShell>
  );
}

export function ContinueLearningWidget() {
  return (
    <WidgetShell widgetId={WidgetId.CONTINUE_LEARNING} title="Continue Learning" variant="elevated" hover emptyMessage="No module in progress.">
      {(data: ContinueLearningWidgetData) => (
        <div className="space-y-4">
          <p className="text-sm font-medium">{data.moduleTitle}</p>
          <Progress value={data.progress} className="h-2" />
          <p className="text-xs text-muted-foreground">{data.progress}% complete</p>
          <Button asChild className="w-full">
            <Link href={data.route}><Play className="mr-2 h-4 w-4" />Continue</Link>
          </Button>
        </div>
      )}
    </WidgetShell>
  );
}

export function ResumeMockExamWidget() {
  return (
    <WidgetShell widgetId={WidgetId.RESUME_MOCK_EXAM} title="Resume Mock Exam" emptyMessage="No exam in progress.">
      {(data: ResumeMockExamWidgetData) =>
        data.exam ? (
          <div className="space-y-4">
            <p className="text-sm font-medium">{data.exam.title}</p>
            <p className="text-xs text-muted-foreground">{data.exam.questionCount} questions · {data.exam.duration} min</p>
            <Button asChild className="w-full">
              <Link href={ROUTES.mockExams}>Resume exam</Link>
            </Button>
          </div>
        ) : null
      }
    </WidgetShell>
  );
}

export function ReviewWeakAreasWidget() {
  return (
    <WidgetShell widgetId={WidgetId.REVIEW_WEAK_AREAS} title="Review Weak Areas" emptyMessage="No weak areas to review.">
      {(data: ReviewWeakAreasWidgetData) => (
        <div className="space-y-4">
          {data.topArea && (
            <div className="rounded-xl border border-rose-500/10 bg-rose-500/5 p-3">
              <p className="text-sm font-medium">{data.topArea.name}</p>
              <p className="text-xs text-muted-foreground">{data.topArea.mastery}% mastery</p>
            </div>
          )}
          <p className="text-xs text-muted-foreground">{data.totalWeakAreas} areas need attention</p>
          <Button asChild variant="outline" className="w-full">
            <Link href={data.route}><AlertCircle className="mr-2 h-4 w-4" />Start review</Link>
          </Button>
        </div>
      )}
    </WidgetShell>
  );
}

export function AITutorWidget() {
  return (
    <WidgetShell widgetId={WidgetId.AI_TUTOR} title="AI Tutor" hover>
      {(data: AITutorWidgetData) => (
        <div className="space-y-4 text-center">
          <Bot className="mx-auto h-10 w-10 text-indigo-400" />
          {data.nextTopic && (
            <p className="text-sm text-muted-foreground">Suggested focus: <span className="font-medium text-foreground">{data.nextTopic}</span></p>
          )}
          <Button asChild className="w-full">
            <Link href={data.route}>Open AI Tutor</Link>
          </Button>
        </div>
      )}
    </WidgetShell>
  );
}

export function UploadResourceWidget() {
  return (
    <WidgetShell widgetId={WidgetId.UPLOAD_RESOURCE} title="Upload Resource" hover>
      {(data: UploadResourceWidgetData) => (
        <div className="space-y-4 text-center">
          <Upload className="mx-auto h-10 w-10 text-violet-400" />
          <p className="text-sm text-muted-foreground">{data.recentUploadCount} recent uploads</p>
          <Button asChild variant="outline" className="w-full">
            <Link href={data.route}>Upload resource</Link>
          </Button>
        </div>
      )}
    </WidgetShell>
  );
}
