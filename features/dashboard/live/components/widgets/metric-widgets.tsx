"use client";

import { motion } from "framer-motion";
import {
  Clock,
  Flame,
  Target,
  Zap,
  TrendingUp,
  AlertTriangle,
  Focus,
  Trophy,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { WidgetId } from "@/types/dashboard/enums";
import type {
  XPWidgetData,
  LevelWidgetData,
  StudyStreakWidgetData,
  WeeklyProgressWidgetData,
  MonthlyProgressWidgetData,
  StudyTimeWidgetData,
  AccuracyWidgetData,
  PredictedExamScoreWidgetData,
  ReadinessScoreWidgetData,
  BurnoutRiskWidgetData,
  FocusScoreWidgetData,
  LearningVelocityWidgetData,
} from "@/types/dashboard";
import { WidgetShell } from "../widget-shell";
import { AnimatedCounter } from "../../../v2/components/animated-counter";
import { MetricReadiness } from "../../../v2/components/metric-readiness";
import { MetricSpeedometer } from "../../../v2/components/metric-speedometer";
import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";

function MetricCard({
  label,
  value,
  suffix,
  icon: Icon,
  accent,
  sub,
}: {
  label: string;
  value: number;
  suffix?: string;
  icon: LucideIcon;
  accent: string;
  sub?: string;
}) {
  return (
    <div className="flex items-start justify-between gap-2">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
        <p className="mt-1 text-2xl font-bold tabular-nums">
          <AnimatedCounter value={value} suffix={suffix} />
        </p>
        {sub && <p className="mt-0.5 text-[10px] text-muted-foreground">{sub}</p>}
      </div>
      <Icon className={cn("h-5 w-5", accent)} />
    </div>
  );
}

export function XPWidget() {
  return (
    <WidgetShell widgetId={WidgetId.XP} padding="sm" hover showLiveIndicator={false}>
      {(data: XPWidgetData) => (
        <MetricCard label="XP" value={data.value} icon={Zap} accent="text-amber-400" sub={`Level ${data.level} · ${data.xpToNextLevel} to next`} />
      )}
    </WidgetShell>
  );
}

export function LevelWidget() {
  return (
    <WidgetShell widgetId={WidgetId.LEVEL} padding="sm" hover showLiveIndicator={false}>
      {(data: LevelWidgetData) => (
        <MetricCard label="Level" value={data.value} icon={Trophy} accent="text-violet-400" sub={data.levelName} />
      )}
    </WidgetShell>
  );
}

export function StudyStreakWidget() {
  return (
    <WidgetShell widgetId={WidgetId.STUDY_STREAK} padding="sm" hover showLiveIndicator={false}>
      {(data: StudyStreakWidgetData) => (
        <MetricCard label="Streak" value={data.value} suffix="d" icon={Flame} accent="text-orange-400" sub={`Best ${data.longestStreak}d`} />
      )}
    </WidgetShell>
  );
}

export function StudyTimeWidget() {
  return (
    <WidgetShell widgetId={WidgetId.STUDY_TIME} padding="sm" hover showLiveIndicator={false}>
      {(data: StudyTimeWidgetData) => (
        <MetricCard label="Study Time" value={data.value} suffix="h" icon={Clock} accent="text-violet-400" sub={`${Math.round(data.dailyAverage)}m/day avg`} />
      )}
    </WidgetShell>
  );
}

export function AccuracyWidget() {
  return (
    <WidgetShell widgetId={WidgetId.ACCURACY} padding="sm" hover showLiveIndicator={false}>
      {(data: AccuracyWidgetData) => (
        <MetricCard label="Accuracy" value={data.value} suffix="%" icon={Target} accent="text-emerald-400" sub={`${data.correctCount}/${data.totalAttempts} correct`} />
      )}
    </WidgetShell>
  );
}

export function PredictedExamScoreWidget() {
  return (
    <WidgetShell widgetId={WidgetId.PREDICTED_EXAM_SCORE} padding="sm" hover>
      {(data: PredictedExamScoreWidgetData) => (
        <div className="flex items-center justify-center py-2">
          <MetricSpeedometer value={data.value} />
        </div>
      )}
    </WidgetShell>
  );
}

export function ReadinessScoreWidget() {
  return (
    <WidgetShell widgetId={WidgetId.READINESS_SCORE} padding="sm" hover>
      {(data: ReadinessScoreWidgetData) => (
        <div className="flex items-center justify-center py-2">
          <MetricReadiness score={data.value} trend={data.onTrack ? 5 : -2} />
        </div>
      )}
    </WidgetShell>
  );
}

export function BurnoutRiskWidget() {
  const riskColors = {
    low: "text-emerald-400 border-emerald-500/20 bg-emerald-500/10",
    moderate: "text-amber-400 border-amber-500/20 bg-amber-500/10",
    high: "text-orange-400 border-orange-500/20 bg-orange-500/10",
    critical: "text-rose-400 border-rose-500/20 bg-rose-500/10",
  };

  return (
    <WidgetShell widgetId={WidgetId.BURNOUT_RISK} title="Burnout Risk" padding="sm">
      {(data: BurnoutRiskWidgetData) => (
        <div className="space-y-3">
          <div className={cn("inline-flex rounded-full border px-3 py-1 text-xs font-semibold uppercase", riskColors[data.level])}>
            {data.level} risk
          </div>
          <Progress value={data.score} className="h-2" />
          <ul className="space-y-1">
            {data.factors.slice(0, 2).map((f, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
                {f}
              </li>
            ))}
          </ul>
        </div>
      )}
    </WidgetShell>
  );
}

export function FocusScoreWidget() {
  return (
    <WidgetShell widgetId={WidgetId.FOCUS_SCORE} padding="sm" hover showLiveIndicator={false}>
      {(data: FocusScoreWidgetData) => (
        <MetricCard label="Focus" value={data.value} suffix="%" icon={Focus} accent="text-cyan-400" />
      )}
    </WidgetShell>
  );
}

export function LearningVelocityWidget() {
  return (
    <WidgetShell widgetId={WidgetId.LEARNING_VELOCITY} padding="sm" hover showLiveIndicator={false}>
      {(data: LearningVelocityWidgetData) => (
        <MetricCard label="Velocity" value={data.value} icon={TrendingUp} accent="text-indigo-400" sub={`${data.topicsPerWeek} topics/week`} />
      )}
    </WidgetShell>
  );
}

export function WeeklyProgressWidget() {
  return (
    <WidgetShell widgetId={WidgetId.WEEKLY_PROGRESS} title="Weekly Progress" hover>
      {(data: WeeklyProgressWidgetData) => (
        <div className="space-y-4">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">{Math.round(data.totalMinutes / 60)}h studied</span>
            <span className="font-semibold">{data.progress}% of goal</span>
          </div>
          <Progress value={data.progress} className="h-2" />
          <div className="flex items-end gap-1.5 h-24">
            {data.days.map((day) => {
              const maxMin = Math.max(...data.days.map((d) => d.minutes), 1);
              const height = (day.minutes / maxMin) * 100;
              return (
                <div key={day.date} className="flex flex-1 flex-col items-center gap-1">
                  <div className="w-full rounded-t bg-indigo-500/60" style={{ height: `${Math.max(height, 4)}%` }} />
                  <span className="text-[9px] text-muted-foreground">
                    {new Date(day.date).toLocaleDateString("en-US", { weekday: "narrow" })}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </WidgetShell>
  );
}

export function MonthlyProgressWidget() {
  return (
    <WidgetShell widgetId={WidgetId.MONTHLY_PROGRESS} title="Monthly Progress" hover>
      {(data: MonthlyProgressWidgetData) => (
        <div className="space-y-4">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">{Math.round(data.totalMinutes / 60)}h this month</span>
            <span className="font-semibold">{data.progress}% of goal</span>
          </div>
          <Progress value={data.progress} className="h-2" />
          <div className="grid grid-cols-4 gap-2">
            {data.weeks.map((w) => (
              <div key={w.week} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-center">
                <p className="text-xs text-muted-foreground">W{w.week}</p>
                <p className="text-sm font-semibold">{Math.round(w.minutes / 60)}h</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </WidgetShell>
  );
}

export function MetricsGrid() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
    >
      <XPWidget />
      <LevelWidget />
      <StudyStreakWidget />
      <StudyTimeWidget />
      <AccuracyWidget />
    </motion.div>
  );
}

export function InsightsGrid() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <PredictedExamScoreWidget />
      <ReadinessScoreWidget />
      <BurnoutRiskWidget />
      <FocusScoreWidget />
      <LearningVelocityWidget />
    </div>
  );
}
