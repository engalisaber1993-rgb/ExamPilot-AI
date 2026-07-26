/**
 * Enterprise Learning Workflow Engine — analytics and tracking types.
 */

import type { GoalStatus, StreakType } from "./enums";

/** Study consistency metrics. */
export type StudyConsistencyMetrics = {
  /** Days studied in last 7 days. */
  weeklyActiveDays: number;
  /** Days studied in last 30 days. */
  monthlyActiveDays: number;
  /** Average daily study minutes over last 30 days. */
  averageDailyMinutes: number;
  /** Consistency score 0–100. */
  consistencyScore: number;
  /** Longest streak ever. */
  longestStreak: number;
};

/** Streak record. */
export type StreakRecord = {
  type: StreakType;
  current: number;
  longest: number;
  lastActiveDate: string;
  isActive: boolean;
};

/** Goal completion tracking. */
export type GoalProgress = {
  goalId: string;
  title: string;
  targetValue: number;
  currentValue: number;
  unit: string;
  status: GoalStatus;
  deadline?: string;
  progressPercent: number;
};

/** Readiness forecast point. */
export type ReadinessForecastPoint = {
  date: string;
  predictedReadiness: number;
  confidence: number;
  factors: string[];
};

/** Time investment breakdown. */
export type TimeInvestmentBreakdown = {
  totalMinutes: number;
  byTaskType: Record<string, number>;
  byDomain: Record<string, number>;
  periodStart: string;
  periodEnd: string;
};

/** Knowledge growth signal. */
export type KnowledgeGrowthMetrics = {
  topicsStarted: number;
  topicsMastered: number;
  averageMasteryGain: number;
  weakTopicsImproved: number;
  periodStart: string;
  periodEnd: string;
};

/** Full workflow analytics snapshot. */
export type WorkflowAnalytics = {
  userId: string;
  certificationId: string;
  consistency: StudyConsistencyMetrics;
  streaks: StreakRecord[];
  goalProgress: GoalProgress[];
  timeInvested: TimeInvestmentBreakdown;
  knowledgeGrowth: KnowledgeGrowthMetrics;
  capturedAt: string;
};

/** Analytics query parameters. */
export type WorkflowAnalyticsQuery = {
  userId: string;
  certificationId: string;
  periodDays?: number;
};
