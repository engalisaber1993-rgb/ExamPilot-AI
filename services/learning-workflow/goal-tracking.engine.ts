/**
 * Enterprise Learning Workflow Engine — Goal Tracking Engine.
 */

import type {
  GoalProgress,
  GoalStatus,
  IGoalTrackingEngine,
  IWorkflowStore,
  StudyGoal,
  WorkflowContext,
} from "@/types/learning-workflow";
import { inMemoryWorkflowStore } from "./store/in-memory-workflow.store";
import {
  createServiceError,
  failure,
  generateWorkflowId,
  nowIso,
  success,
} from "./utils/workflow.utils";

export function createGoalTrackingEngine(
  store: IWorkflowStore = inMemoryWorkflowStore
): IGoalTrackingEngine {
  return {
    async createGoal(goalInput) {
      const goal: StudyGoal = {
        ...goalInput,
        id: generateWorkflowId(),
        createdAt: nowIso(),
        updatedAt: nowIso(),
      };
      await store.saveGoal(goal);
      return success(goal);
    },

    async updateGoalProgress(goalId, increment) {
      const goalResult = await store.getGoalById(goalId);
      if (!goalResult.success || !goalResult.data) {
        return failure(createServiceError("GOAL_NOT_FOUND", `Goal ${goalId} not found`));
      }

      return store.updateGoal(goalId, {
        currentValue: goalResult.data.currentValue + increment,
        updatedAt: nowIso(),
      });
    },

    async evaluateGoals(context) {
      const goalsResult = await store.getGoals(context.userId, context.certificationId);
      if (!goalsResult.success) return goalsResult;

      const progress: GoalProgress[] = goalsResult.data.map((goal) => ({
        goalId: goal.id,
        title: goal.title,
        targetValue: goal.targetValue,
        currentValue: goal.currentValue,
        unit: goal.unit,
        status: evaluateGoalStatus(goal),
        deadline: goal.deadline,
        progressPercent: goal.targetValue > 0
          ? Math.round((goal.currentValue / goal.targetValue) * 100)
          : 0,
      }));

      return success(progress);
    },

    async syncGoalsFromContext(context) {
      const existing = await store.getGoals(context.userId, context.certificationId);
      const goals: StudyGoal[] = existing.success ? [...existing.data] : [];

      const readinessGoal = goals.find((g) => g.unit === "readiness_percent");
      if (!readinessGoal) {
        const newGoal: StudyGoal = {
          id: generateWorkflowId(),
          userId: context.userId,
          certificationId: context.certificationId,
          title: "Target Readiness",
          description: `Reach ${context.targetScore}% readiness`,
          targetValue: context.targetScore,
          currentValue: context.currentReadiness,
          unit: "readiness_percent",
          deadline: context.examDate,
          createdAt: nowIso(),
          updatedAt: nowIso(),
        };
        await store.saveGoal(newGoal);
        goals.push(newGoal);
      } else {
        await store.updateGoal(readinessGoal.id, {
          currentValue: context.currentReadiness,
          updatedAt: nowIso(),
        });
      }

      return success(goals);
    },
  };
}

function evaluateGoalStatus(goal: StudyGoal): GoalStatus {
  const progress = goal.targetValue > 0 ? goal.currentValue / goal.targetValue : 0;
  if (progress >= 1) return "achieved" as GoalStatus;
  if (goal.deadline && new Date(goal.deadline) < new Date() && progress < 1) {
    return "missed" as GoalStatus;
  }
  if (progress >= 0.7) return "on_track" as GoalStatus;
  if (progress >= 0.4) return "at_risk" as GoalStatus;
  return "behind" as GoalStatus;
}

export const goalTrackingEngine = createGoalTrackingEngine();
