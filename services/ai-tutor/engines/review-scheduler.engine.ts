/**
 * Enterprise AI Tutor Platform — Review scheduler engine.
 */

import type {
  IReviewSchedulerEngine,
  TutorContext,
} from "@/types/ai-tutor";
import { TutorExplanationDepth } from "@/types/ai-tutor";
import type { EnterpriseQuestion } from "@/types/question-engine";
import type { ILearningWorkflowTutorAdapter } from "@/types/ai-tutor";
import { addDays, nowIso } from "../utils/tutor.utils";

export function createReviewSchedulerEngine(
  workflowAdapter: ILearningWorkflowTutorAdapter
): IReviewSchedulerEngine {
  return {
    calculateReviewDate(context, topicId, accuracy) {
      const topicAttempts = context.recentAttempts.filter((a) => a.topicId === topicId);
      const lastStudiedAt = topicAttempts[0]?.answeredAt;
      return workflowAdapter.calculateReviewDate(topicId, accuracy, lastStudiedAt);
    },

    estimateStudyTime(question, depth) {
      const baseMinutes = Math.max(1, Math.ceil(question.estimatedTimeSeconds / 60));

      switch (depth) {
        case TutorExplanationDepth.CONCISE:
          return baseMinutes;
        case TutorExplanationDepth.DETAILED:
          return baseMinutes + 3;
        default:
          return baseMinutes + 1;
      }
    },
  };
}

export function defaultReviewDate(daysFromNow = 3): string {
  return addDays(nowIso(), daysFromNow);
}
