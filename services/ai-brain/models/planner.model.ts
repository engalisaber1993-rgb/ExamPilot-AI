/**
 * Planner model — generates daily, weekly, and monthly study plans.
 * Allocates time based on weak domains, exam timeline, and daily capacity.
 */

import type {
  BrainConfig,
  CertificationContent,
  DailyPlan,
  MonthlyPlan,
  PlanItem,
  PlannerInput,
  PlannerOutput,
  ProgressAnalysis,
  StudentProfile,
  WeeklyPlan,
} from "@/types/ai-brain";
import {
  addDays,
  daysUntil,
  endOfMonth,
  formatDuration,
  hoursToMinutes,
  startOfMonth,
  startOfWeek,
  toISODate,
} from "../utils/date.utils";
import { generateId, topN } from "../utils/math.utils";

type PlannerContext = {
  profile: StudentProfile;
  analysis: ProgressAnalysis;
  content: CertificationContent;
  config: BrainConfig;
};

export function generateStudyPlan(
  input: PlannerInput,
  context: PlannerContext
): PlannerOutput {
  const now = input.startDate ? new Date(input.startDate) : new Date();

  switch (input.granularity) {
    case "daily":
      return {
        daily: generateDailyPlan(now, input, context),
        generatedAt: new Date().toISOString(),
      };
    case "weekly":
      return {
        weekly: generateWeeklyPlan(now, input, context),
        generatedAt: new Date().toISOString(),
      };
    case "monthly":
      return {
        monthly: generateMonthlyPlan(now, input, context),
        generatedAt: new Date().toISOString(),
      };
  }
}

export function generateDailyPlan(
  date: Date,
  input: PlannerInput,
  context: PlannerContext
): DailyPlan {
  const { profile, analysis, content, config } = context;
  const items: PlanItem[] = [];
  let remainingMinutes = input.dailyAvailableMinutes;

  const weakTopics = analysis.snapshot.topics
    .filter((t) => t.mastery < config.weakDomainThreshold)
    .sort((a, b) => a.mastery - b.mastery);

  for (const topic of topN(weakTopics, 2)) {
    if (remainingMinutes < 15) break;
    const duration = Math.min(config.defaultSessionMinutes, remainingMinutes);
    items.push(createPlanItem({
      title: `Practice: ${topic.topicName}`,
      description: `Targeted practice for ${topic.domainName}`,
      topicId: topic.topicId,
      domainId: topic.domainId,
      contentType: "practice",
      durationMinutes: duration,
      scheduledAt: scheduleTime(date, items.length),
      priority: topic.mastery < 50 ? "critical" : "high",
      rationale: `${topic.mastery}% mastery — below threshold`,
    }));
    remainingMinutes -= duration;
  }

  for (const topic of topN(analysis.forgottenTopics, 1)) {
    if (remainingMinutes < 15) break;
    const duration = Math.min(20, remainingMinutes);
    items.push(createPlanItem({
      title: `Review: ${topic.topicName}`,
      description: `Spaced repetition review (${topic.daysSinceLastStudy} days since last study)`,
      topicId: topic.topicId,
      domainId: topic.domainId,
      contentType: "review",
      durationMinutes: duration,
      scheduledAt: scheduleTime(date, items.length),
      priority: "medium",
      rationale: "Forgotten topic — retention at risk",
    }));
    remainingMinutes -= duration;
  }

  if (remainingMinutes >= 20 && analysis.snapshot.overallMastery >= 60) {
    items.push(createPlanItem({
      title: "Flashcard review",
      description: "Quick review of key concepts across domains",
      contentType: "flashcard",
      durationMinutes: Math.min(20, remainingMinutes),
      scheduledAt: scheduleTime(date, items.length),
      priority: "low",
      rationale: "Maintenance review for strong retention",
    }));
  }

  const focusDomains = [...new Set(
    items.map((i) => i.domainId).filter(Boolean) as string[]
  )].map(
    (id) => content.domains.find((d) => d.id === id)?.name ?? id
  );

  return {
    date: toISODate(date),
    certificationId: input.certificationId,
    items,
    totalMinutes: items.reduce((sum, i) => sum + i.durationMinutes, 0),
    focusDomains,
    summary: buildDailySummary(items, input.dailyAvailableMinutes),
  };
}

export function generateWeeklyPlan(
  date: Date,
  input: PlannerInput,
  context: PlannerContext
): WeeklyPlan {
  const weekStart = startOfWeek(date);
  const days: DailyPlan[] = [];
  const weeklyGoalMinutes = hoursToMinutes(input.weeklyGoalHours);

  for (let i = 0; i < 7; i++) {
    const dayDate = addDays(weekStart, i);
    if (daysUntil(input.examDate, dayDate) < 0) break;

    const isRestDay = i === 6;
    if (isRestDay) {
      days.push({
        date: toISODate(dayDate),
        certificationId: input.certificationId,
        items: [],
        totalMinutes: 0,
        focusDomains: [],
        summary: "Rest day — light review optional",
      });
      continue;
    }

    days.push(generateDailyPlan(dayDate, input, context));
  }

  const totalMinutes = days.reduce((sum, d) => sum + d.totalMinutes, 0);

  return {
    weekStart: toISODate(weekStart),
    weekEnd: toISODate(addDays(weekStart, 6)),
    certificationId: input.certificationId,
    days,
    totalMinutes,
    weeklyGoalMinutes,
    completionTarget: Math.min(100, Math.round((totalMinutes / weeklyGoalMinutes) * 100)),
    summary: buildWeeklySummary(days, totalMinutes, weeklyGoalMinutes, context),
  };
}

export function generateMonthlyPlan(
  date: Date,
  input: PlannerInput,
  context: PlannerContext
): MonthlyPlan {
  const monthStart = startOfMonth(date);
  const monthEnd = endOfMonth(date);
  const weeks: WeeklyPlan[] = [];
  let currentWeekStart = startOfWeek(monthStart);

  while (currentWeekStart <= monthEnd) {
    weeks.push(generateWeeklyPlan(currentWeekStart, input, context));
    currentWeekStart = addDays(currentWeekStart, 7);
  }

  const totalMinutes = weeks.reduce((sum, w) => sum + w.totalMinutes, 0);
  const daysLeft = daysUntil(input.examDate);
  const milestones = buildMonthlyMilestones(input, context, daysLeft);

  return {
    monthStart: toISODate(monthStart),
    monthEnd: toISODate(monthEnd),
    certificationId: input.certificationId,
    weeks,
    milestones,
    totalMinutes,
    summary: buildMonthlySummary(weeks, milestones, daysLeft),
  };
}

function createPlanItem(
  params: Omit<PlanItem, "id" | "completed">
): PlanItem {
  return {
    id: generateId("plan"),
    completed: false,
    ...params,
  };
}

function scheduleTime(date: Date, index: number): string {
  const scheduled = new Date(date);
  scheduled.setHours(9 + index * 2, 0, 0, 0);
  return scheduled.toISOString();
}

function buildDailySummary(items: PlanItem[], availableMinutes: number): string {
  if (items.length === 0) {
    return "No study items scheduled — consider adding practice or review.";
  }
  const total = items.reduce((sum, i) => sum + i.durationMinutes, 0);
  const utilization = Math.round((total / availableMinutes) * 100);
  return `${items.length} items planned (${formatDuration(total)}, ${utilization}% of available time).`;
}

function buildWeeklySummary(
  days: DailyPlan[],
  totalMinutes: number,
  goalMinutes: number,
  context: PlannerContext
): string {
  const activeDays = days.filter((d) => d.items.length > 0).length;
  const weakCount = context.analysis.weakDomains.length;
  return `${activeDays} study days, ${formatDuration(totalMinutes)} total (${Math.round((totalMinutes / goalMinutes) * 100)}% of weekly goal). Focus on ${weakCount} weak domain${weakCount !== 1 ? "s" : ""}.`;
}

function buildMonthlySummary(
  weeks: WeeklyPlan[],
  milestones: { title: string; completed: boolean }[],
  daysLeft: number
): string {
  const pendingMilestones = milestones.filter((m) => !m.completed).length;
  return `${weeks.length} weeks planned with ${pendingMilestones} milestone${pendingMilestones !== 1 ? "s" : ""} remaining. ${daysLeft} days until exam.`;
}

function buildMonthlyMilestones(
  input: PlannerInput,
  context: PlannerContext,
  daysLeft: number
) {
  const milestones = [];
  const now = new Date();

  if (context.analysis.snapshot.mockExamsCompleted < 1) {
    milestones.push({
      id: generateId("milestone"),
      title: "Complete first mock exam",
      targetDate: toISODate(addDays(now, 7)),
      description: "Baseline assessment to identify gaps",
      completed: false,
    });
  }

  if (context.analysis.weakDomains.length > 0) {
    milestones.push({
      id: generateId("milestone"),
      title: `Improve ${context.analysis.weakDomains[0]!.domainName} to 70%`,
      targetDate: toISODate(addDays(now, 14)),
      description: "Raise weakest domain above mastery threshold",
      completed: context.analysis.weakDomains[0]!.mastery >= 70,
    });
  }

  if (daysLeft > 30) {
    milestones.push({
      id: generateId("milestone"),
      title: "Complete full curriculum review",
      targetDate: toISODate(addDays(now, 30)),
      description: "Cover all domains at least once",
      completed: context.analysis.snapshot.overallMastery >= 75,
    });
  }

  return milestones;
}
