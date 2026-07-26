/**
 * Enterprise Learning Workflow Engine — domain models for plan generation.
 */

import type { WorkflowContext } from "@/types/learning-workflow";
import {
  DEFAULT_XP_BY_TASK,
  MissionDifficulty,
  MissionPriority,
  MissionStatus,
  MissionTaskType,
  type MissionTask,
} from "@/types/learning-workflow";
import { generateWorkflowId, toDateString } from "../utils/workflow.utils";

/** Compute days until exam from context. */
export function resolveDaysUntilExam(context: WorkflowContext): number {
  if (context.daysUntilExam !== undefined) return context.daysUntilExam;
  const today = new Date();
  const exam = new Date(context.examDate);
  return Math.max(0, Math.ceil((exam.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)));
}

/** Determine mission priority from topic weakness and exam proximity. */
export function resolveTaskPriority(
  isWeakArea: boolean,
  daysUntilExam: number
): MissionPriority {
  if (isWeakArea && daysUntilExam <= 14) return MissionPriority.CRITICAL;
  if (isWeakArea) return MissionPriority.HIGH;
  if (daysUntilExam <= 7) return MissionPriority.HIGH;
  return MissionPriority.MEDIUM;
}

/** Map accuracy to mission difficulty. */
export function resolveTaskDifficulty(accuracy: number): MissionDifficulty {
  if (accuracy >= 85) return MissionDifficulty.HARD;
  if (accuracy >= 60) return MissionDifficulty.MEDIUM;
  return MissionDifficulty.EASY;
}

/** Build a mission task skeleton. */
export function createMissionTask(
  partial: Pick<MissionTask, "type" | "title" | "description"> &
    Partial<Omit<MissionTask, "type" | "title" | "description">>
): MissionTask {
  const duration = partial.durationMinutes ?? 20;
  return {
    id: partial.id ?? generateWorkflowId(),
    type: partial.type,
    title: partial.title,
    description: partial.description,
    topicId: partial.topicId,
    domainId: partial.domainId,
    resourceId: partial.resourceId,
    priority: partial.priority ?? MissionPriority.MEDIUM,
    durationMinutes: duration,
    estimatedCompletionMinutes: partial.estimatedCompletionMinutes ?? duration,
    xpReward: partial.xpReward ?? DEFAULT_XP_BY_TASK[partial.type],
    difficulty: partial.difficulty ?? MissionDifficulty.MEDIUM,
    status: partial.status ?? MissionStatus.PENDING,
    dependencies: partial.dependencies ?? [],
    scheduledAt: partial.scheduledAt,
    completedAt: partial.completedAt,
    rationale: partial.rationale ?? "",
  };
}

/** Select weak topics prioritized by accuracy and recency. */
export function selectWeakTopics(context: WorkflowContext, limit: number): typeof context.weakAreas {
  return [...context.weakAreas]
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, limit);
}

/** Compute spaced repetition interval in days. */
export function computeReviewInterval(
  repetitionCount: number,
  masteryLevel: number
): number {
  const base = 1;
  const growth = Math.pow(2, repetitionCount);
  const masteryFactor = masteryLevel >= 80 ? 1.5 : masteryLevel >= 60 ? 1.0 : 0.75;
  return Math.round(base * growth * masteryFactor);
}

/** Determine if today should include a rest task. */
export function shouldIncludeRestDay(
  daysUntilExam: number,
  stressLevel: number,
  dayOfWeek: number
): boolean {
  if (stressLevel >= 70) return true;
  if (daysUntilExam <= 3) return false;
  return dayOfWeek === 0;
}

/** Compute consistency score from active days. */
export function computeConsistencyScore(
  activeDays: number,
  periodDays: number
): number {
  if (periodDays <= 0) return 0;
  return Math.round((activeDays / periodDays) * 100);
}

/** Format date for plan keys. */
export function formatPlanDate(date: Date): string {
  return toDateString(date);
}
