import type { ContentType, PlanGranularity, PriorityLevel } from "./common";

export type PlanItem = {
  id: string;
  title: string;
  description: string;
  topicId?: string;
  domainId?: string;
  contentType: ContentType;
  durationMinutes: number;
  scheduledAt: string;
  priority: PriorityLevel;
  completed: boolean;
  rationale: string;
};

export type DailyPlan = {
  date: string;
  certificationId: string;
  items: PlanItem[];
  totalMinutes: number;
  focusDomains: string[];
  summary: string;
};

export type WeeklyPlan = {
  weekStart: string;
  weekEnd: string;
  certificationId: string;
  days: DailyPlan[];
  totalMinutes: number;
  weeklyGoalMinutes: number;
  completionTarget: number;
  summary: string;
};

export type MonthlyPlan = {
  monthStart: string;
  monthEnd: string;
  certificationId: string;
  weeks: WeeklyPlan[];
  milestones: PlanMilestone[];
  totalMinutes: number;
  summary: string;
};

export type PlanMilestone = {
  id: string;
  title: string;
  targetDate: string;
  description: string;
  completed: boolean;
};

export type PlannerInput = {
  certificationId: string;
  examDate: string;
  dailyAvailableMinutes: number;
  weeklyGoalHours: number;
  granularity: PlanGranularity;
  startDate?: string;
};

export type PlannerOutput = {
  daily?: DailyPlan;
  weekly?: WeeklyPlan;
  monthly?: MonthlyPlan;
  generatedAt: string;
};
