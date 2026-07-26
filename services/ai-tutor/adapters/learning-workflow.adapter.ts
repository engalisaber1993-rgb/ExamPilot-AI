/**
 * Enterprise AI Tutor Platform — Learning Workflow adapter.
 * Consumes Learning Workflow without modifying it.
 */

import type { ILearningWorkflowTutorAdapter } from "@/types/ai-tutor";
import type { WorkflowContext } from "@/types/learning-workflow";
import { learningWorkflowService } from "@/services/learning-workflow";
import { computeReviewInterval } from "@/services/learning-workflow/models/planner.model";
import { createServiceError, addDays, nowIso, success } from "../utils/tutor.utils";
import { TutorErrorCode } from "@/types/ai-tutor";

export function createLearningWorkflowTutorAdapter(): ILearningWorkflowTutorAdapter {
  return {
    async buildWorkflowContext(userId, certificationId) {
      try {
        const context = learningWorkflowService.buildContext({
          userId,
          certificationId,
          examDate: addDays(nowIso(), 90),
          targetScore: 70,
        });
        return success(context);
      } catch (error) {
        return {
          success: false,
          error: createServiceError(
            TutorErrorCode.ADAPTER_ERROR,
            error instanceof Error ? error.message : "Failed to build workflow context",
            { userId, certificationId }
          ),
        };
      }
    },

    async orchestrateWorkflow(context: WorkflowContext) {
      const result = await learningWorkflowService.orchestrate(context);
      if (!result.success) {
        return {
          success: false,
          error: createServiceError(
            TutorErrorCode.ADAPTER_ERROR,
            result.error.message
          ),
        };
      }
      return success(result.data);
    },

    calculateReviewDate(_topicId, accuracy, lastStudiedAt) {
      const masteryLevel = Math.round(accuracy);
      const repetition = lastStudiedAt ? 1 : 0;
      const intervalDays = computeReviewInterval(repetition, masteryLevel);
      const baseDate = lastStudiedAt ?? nowIso();
      return addDays(baseDate, intervalDays);
    },
  };
}

export const learningWorkflowTutorAdapter = createLearningWorkflowTutorAdapter();
