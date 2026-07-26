/**
 * Enterprise Learning Workflow Engine — study plan and schedule types.
 */

import type { MissionTaskType, PlanGranularity, ScheduleType } from "./enums";
import type { MissionPriority } from "./enums";

/** Scheduled study block within a plan. */
export type StudyBlock = {
  id: string;
  title: string;
  description: string;
  topicId?: string;
  domainId?: string;
  taskType: MissionTaskType;
  durationMinutes: number;
  scheduledAt: string;
  priority: MissionPriority;
  completed: boolean;
  rationale: string;
};

/** Daily study plan. */
export type WorkflowDailyPlan = {
  date: string;
  certificationId: string;
  blocks: StudyBlock[];
  totalMinutes: number;
  focusDomains: string[];
  summary: string;
};

/** Weekly study plan. */
export type WorkflowWeeklyPlan = {
  weekStart: string;
  weekEnd: string;
  certificationId: string;
  days: WorkflowDailyPlan[];
  totalMinutes: number;
  weeklyGoalMinutes: number;
  completionTarget: number;
  summary: string;
};

/** Monthly study plan. */
export type WorkflowMonthlyPlan = {
  monthStart: string;
  monthEnd: string;
  certificationId: string;
  weeks: WorkflowWeeklyPlan[];
  milestones: PlanMilestone[];
  totalMinutes: number;
  summary: string;
};

/** Plan milestone marker. */
export type PlanMilestone = {
  id: string;
  title: string;
  targetDate: string;
  description: string;
  completed: boolean;
};

/** Review schedule entry (spaced repetition). */
export type ReviewScheduleEntry = {
  id: string;
  topicId: string;
  topicName: string;
  nextReviewAt: string;
  intervalDays: number;
  repetitionCount: number;
  lastReviewedAt?: string;
  masteryLevel: number;
};

/** Flashcard schedule entry. */
export type FlashcardScheduleEntry = {
  id: string;
  deckId?: string;
  topicId: string;
  cardCount: number;
  scheduledAt: string;
  estimatedMinutes: number;
  completed: boolean;
};

/** Question practice schedule entry. */
export type QuestionScheduleEntry = {
  id: string;
  topicId: string;
  questionCount: number;
  difficulty: "easy" | "medium" | "hard" | "mixed";
  scheduledAt: string;
  estimatedMinutes: number;
  completed: boolean;
};

/** Mock exam schedule entry. */
export type MockExamScheduleEntry = {
  id: string;
  examBlueprintId?: string;
  title: string;
  scheduledAt: string;
  durationMinutes: number;
  isFullLength: boolean;
  completed: boolean;
  resultId?: string;
};

/** Unified schedule bundle. */
export type WorkflowScheduleBundle = {
  reviewSchedule: ReviewScheduleEntry[];
  flashcardSchedule: FlashcardScheduleEntry[];
  questionSchedule: QuestionScheduleEntry[];
  mockExamSchedule: MockExamScheduleEntry[];
  generatedAt: string;
};

/** Study planner input. */
export type StudyPlannerInput = {
  granularity: PlanGranularity;
  startDate?: string;
  weeksAhead?: number;
};

/** Study planner output. */
export type StudyPlannerOutput = {
  daily?: WorkflowDailyPlan;
  weekly?: WorkflowWeeklyPlan;
  monthly?: WorkflowMonthlyPlan;
  schedule?: WorkflowScheduleBundle;
  generatedAt: string;
};

/** Review planner input. */
export type ReviewPlannerInput = {
  topicIds?: string[];
  horizonDays?: number;
};

/** Revision session plan. */
export type RevisionSession = {
  id: string;
  topicId: string;
  topicName: string;
  items: RevisionItem[];
  estimatedMinutes: number;
  priority: MissionPriority;
  scheduledAt: string;
};

/** Single revision item. */
export type RevisionItem = {
  id: string;
  type: ScheduleType;
  referenceId: string;
  title: string;
  reason: string;
};
