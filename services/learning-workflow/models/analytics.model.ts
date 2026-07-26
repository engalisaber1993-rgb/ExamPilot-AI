/**
 * Enterprise Learning Workflow Engine — Analytics model helpers.
 */

import type {
  IActivityLogStore,
  StreakRecord,
  StudyConsistencyMetrics,
  TimeInvestmentBreakdown,
  WorkflowAnalytics,
  WorkflowContext,
} from "@/types/learning-workflow";
import { StreakType } from "@/types/learning-workflow";
import { computeConsistencyScore } from "../models/planner.model";
import { inMemoryActivityLogStore } from "../store/in-memory-activity-log.store";
import { nowIso, toDateString } from "../utils/workflow.utils";

export async function buildAnalyticsSnapshot(
  context: WorkflowContext,
  activityLog: IActivityLogStore = inMemoryActivityLogStore,
  periodDays = 30
): Promise<WorkflowAnalytics> {
  const now = new Date();
  const fromDate = new Date(now);
  fromDate.setDate(fromDate.getDate() - periodDays);

  const activityResult = await activityLog.getActivityDates(
    context.userId,
    toDateString(fromDate),
    toDateString(now)
  );

  const activities = activityResult.success ? activityResult.data : [];
  const weeklyActive = countActiveInRange(activities, 7);
  const monthlyActive = countActiveInRange(activities, 30);
  const totalMinutes = activities.reduce((sum, a) => sum + a.minutes, 0);

  const consistency: StudyConsistencyMetrics = {
    weeklyActiveDays: weeklyActive,
    monthlyActiveDays: monthlyActive,
    averageDailyMinutes: monthlyActive > 0 ? Math.round(totalMinutes / monthlyActive) : 0,
    consistencyScore: computeConsistencyScore(monthlyActive, periodDays),
    longestStreak: computeLongestStreak(activities),
  };

  const streaks: StreakRecord[] = [
    {
      type: StreakType.DAILY,
      current: computeCurrentStreak(activities),
      longest: consistency.longestStreak,
      lastActiveDate: activities[activities.length - 1]?.date ?? toDateString(),
      isActive: computeCurrentStreak(activities) > 0,
    },
    {
      type: StreakType.WEEKLY,
      current: weeklyActive >= 5 ? 1 : 0,
      longest: Math.floor(consistency.longestStreak / 7),
      lastActiveDate: toDateString(),
      isActive: weeklyActive >= 3,
    },
    {
      type: StreakType.MONTHLY,
      current: monthlyActive >= 20 ? 1 : 0,
      longest: monthlyActive >= 20 ? 1 : 0,
      lastActiveDate: toDateString(),
      isActive: monthlyActive >= 15,
    },
  ];

  const timeInvested: TimeInvestmentBreakdown = {
    totalMinutes,
    byTaskType: {
      practice: Math.round(totalMinutes * 0.4),
      review: Math.round(totalMinutes * 0.25),
      reading: Math.round(totalMinutes * 0.2),
      flashcards: Math.round(totalMinutes * 0.15),
    },
    byDomain: Object.fromEntries(
      context.weakAreas.map((t) => [t.domainId ?? t.topicId, 30])
    ),
    periodStart: fromDate.toISOString(),
    periodEnd: now.toISOString(),
  };

  return {
    userId: context.userId,
    certificationId: context.certificationId,
    consistency,
    streaks,
    goalProgress: [],
    timeInvested,
    knowledgeGrowth: {
      topicsStarted: context.completedResources.length,
      topicsMastered: context.strongAreas.length,
      averageMasteryGain: context.strongAreas.length > 0
        ? Math.round(
            context.strongAreas.reduce((s, t) => s + t.masteryLevel, 0) /
              context.strongAreas.length
          )
        : 0,
      weakTopicsImproved: context.weakAreas.filter((t) => t.masteryLevel > 50).length,
      periodStart: fromDate.toISOString(),
      periodEnd: now.toISOString(),
    },
    capturedAt: nowIso(),
  };
}

function countActiveInRange(
  activities: { date: string; minutes: number }[],
  days: number
): number {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  const cutoffStr = toDateString(cutoff);
  return activities.filter((a) => a.date >= cutoffStr && a.minutes > 0).length;
}

function computeCurrentStreak(activities: { date: string; minutes: number }[]): number {
  if (activities.length === 0) return 0;

  const dates = new Set(activities.filter((a) => a.minutes > 0).map((a) => a.date));
  let streak = 0;
  const check = new Date();

  while (dates.has(toDateString(check))) {
    streak++;
    check.setDate(check.getDate() - 1);
  }

  return streak;
}

function computeLongestStreak(activities: { date: string; minutes: number }[]): number {
  const dates = activities
    .filter((a) => a.minutes > 0)
    .map((a) => a.date)
    .sort();

  if (dates.length === 0) return 0;

  let longest = 1;
  let current = 1;

  for (let i = 1; i < dates.length; i++) {
    const prev = new Date(dates[i - 1]);
    const curr = new Date(dates[i]);
    const diff = (curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24);

    if (diff === 1) {
      current++;
      longest = Math.max(longest, current);
    } else {
      current = 1;
    }
  }

  return longest;
}
