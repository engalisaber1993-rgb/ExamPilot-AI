/**
 * Enterprise Learning Workflow Engine — Review Planner.
 */

import type {
  IReviewPlannerEngine,
  IWorkflowStore,
  ReviewPlannerInput,
  ReviewScheduleEntry,
  WorkflowContext,
} from "@/types/learning-workflow";
import { computeReviewInterval } from "./models/planner.model";
import { inMemoryWorkflowStore } from "./store/in-memory-workflow.store";
import {
  addDays,
  failure,
  generateWorkflowId,
  nowIso,
  success,
  validateContext,
} from "./utils/workflow.utils";

export function createReviewPlannerEngine(
  store: IWorkflowStore = inMemoryWorkflowStore
): IReviewPlannerEngine {
  return {
    async generateReviewSchedule(context, input = {}) {
      const validationError = validateContext(context);
      if (validationError) return failure(validationError);

      const horizonDays = input.horizonDays ?? 30;
      const topicFilter = input.topicIds ? new Set(input.topicIds) : null;
      const now = new Date();
      const entries: ReviewScheduleEntry[] = [];

      const topics = context.weakAreas.filter(
        (t) => !topicFilter || topicFilter.has(t.topicId)
      );

      for (const topic of topics) {
        let reviewDate = now;
        let repetition = 0;

        while (repetition < 5) {
          const interval = computeReviewInterval(repetition, topic.masteryLevel);
          reviewDate = addDays(reviewDate, interval);

          if (daysFromNow(reviewDate) > horizonDays) break;

          entries.push({
            id: generateWorkflowId(),
            topicId: topic.topicId,
            topicName: topic.topicName,
            nextReviewAt: reviewDate.toISOString(),
            intervalDays: interval,
            repetitionCount: repetition,
            lastReviewedAt: topic.lastStudiedAt,
            masteryLevel: topic.masteryLevel,
          });

          repetition++;
        }
      }

      await store.saveReviewSchedule(context.userId, entries);
      return success(entries);
    },

    async getDueReviews(userId, asOfDate) {
      const asOf = asOfDate ?? nowIso();
      const scheduleResult = await store.getReviewSchedule(userId);
      if (!scheduleResult.success) return scheduleResult;

      const due = scheduleResult.data.filter((e) => e.nextReviewAt <= asOf);
      return success(due);
    },

    async recordReviewCompletion(entryId, masteryLevel) {
      return failure({
        code: "NOT_IMPLEMENTED",
        message: "Entry update requires userId-scoped store lookup",
        details: { entryId, masteryLevel },
      });
    },
  };
}

function daysFromNow(date: Date): number {
  const now = new Date();
  return Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export const reviewPlannerEngine = createReviewPlannerEngine();
