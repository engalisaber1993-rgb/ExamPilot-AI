/**
 * Enterprise Learning Workflow Engine — in-memory workflow store.
 */

import type {
  DailyMission,
  IWorkflowStore,
  MissionTaskUpdate,
  MockExamScheduleEntry,
  ReviewScheduleEntry,
  StudyGoal,
  StudyReminder,
  WorkflowAnalytics,
  WorkflowContext,
  WorkflowDailyPlan,
  WorkflowMonthlyPlan,
  WorkflowWeeklyPlan,
} from "@/types/learning-workflow";
import { createServiceError, failure, success } from "../utils/workflow.utils";

export function createInMemoryWorkflowStore(): IWorkflowStore {
  const contexts = new Map<string, WorkflowContext>();
  const missions = new Map<string, DailyMission>();
  const dailyPlans = new Map<string, WorkflowDailyPlan>();
  const weeklyPlans = new Map<string, WorkflowWeeklyPlan>();
  const monthlyPlans = new Map<string, WorkflowMonthlyPlan>();
  const reviewSchedules = new Map<string, ReviewScheduleEntry[]>();
  const mockExamSchedules = new Map<string, MockExamScheduleEntry[]>();
  const goals = new Map<string, StudyGoal>();
  const reminders = new Map<string, StudyReminder>();
  const analytics = new Map<string, WorkflowAnalytics>();

  const contextKey = (userId: string, certId: string) => `${userId}:${certId}`;
  const dateKey = (userId: string, date: string) => `${userId}:${date}`;

  return {
    async saveContext(context) {
      contexts.set(contextKey(context.userId, context.certificationId), context);
      return success(undefined);
    },

    async getContext(userId, certificationId) {
      return success(contexts.get(contextKey(userId, certificationId)) ?? null);
    },

    async saveDailyMission(mission) {
      missions.set(mission.id, mission);
      return success(undefined);
    },

    async getDailyMission(userId, date) {
      for (const mission of missions.values()) {
        if (mission.userId === userId && mission.date === date) {
          return success(mission);
        }
      }
      return success(null);
    },

    async updateMissionTask(missionId, update) {
      const mission = missions.get(missionId);
      if (!mission) {
        return failure(createServiceError("MISSION_NOT_FOUND", `Mission ${missionId} not found`));
      }
      const tasks = mission.tasks.map((task) =>
        task.id === update.taskId
          ? {
              ...task,
              status: update.status,
              completedAt: update.completedAt ?? task.completedAt,
            }
          : task
      );
      const updated: DailyMission = { ...mission, tasks };
      missions.set(missionId, updated);
      return success(updated);
    },

    async saveDailyPlan(plan) {
      dailyPlans.set(dateKey(plan.certificationId, plan.date), plan);
      return success(undefined);
    },

    async getDailyPlan(userId, date) {
      for (const plan of dailyPlans.values()) {
        if (plan.date === date) return success(plan);
      }
      return success(null);
    },

    async saveWeeklyPlan(plan) {
      weeklyPlans.set(`${plan.certificationId}:${plan.weekStart}`, plan);
      return success(undefined);
    },

    async getWeeklyPlan(userId, weekStart) {
      for (const plan of weeklyPlans.values()) {
        if (plan.weekStart === weekStart) return success(plan);
      }
      return success(null);
    },

    async saveMonthlyPlan(plan) {
      monthlyPlans.set(`${plan.certificationId}:${plan.monthStart}`, plan);
      return success(undefined);
    },

    async getMonthlyPlan(userId, monthStart) {
      for (const plan of monthlyPlans.values()) {
        if (plan.monthStart === monthStart) return success(plan);
      }
      return success(null);
    },

    async saveReviewSchedule(userId, entries) {
      reviewSchedules.set(userId, entries);
      return success(undefined);
    },

    async getReviewSchedule(userId) {
      return success(reviewSchedules.get(userId) ?? []);
    },

    async saveMockExamSchedule(userId, entries) {
      mockExamSchedules.set(userId, entries);
      return success(undefined);
    },

    async getMockExamSchedule(userId) {
      return success(mockExamSchedules.get(userId) ?? []);
    },

    async saveGoal(goal) {
      goals.set(goal.id, goal);
      return success(undefined);
    },

    async getGoalById(goalId) {
      return success(goals.get(goalId) ?? null);
    },

    async getGoals(userId, certificationId) {
      const result = [...goals.values()].filter(
        (g) => g.userId === userId && g.certificationId === certificationId
      );
      return success(result);
    },

    async updateGoal(goalId, patch) {
      const goal = goals.get(goalId);
      if (!goal) {
        return failure(createServiceError("GOAL_NOT_FOUND", `Goal ${goalId} not found`));
      }
      const updated = { ...goal, ...patch, updatedAt: new Date().toISOString() };
      goals.set(goalId, updated);
      return success(updated);
    },

    async saveReminder(reminder) {
      reminders.set(reminder.id, reminder);
      return success(undefined);
    },

    async getReminders(userId, fromDate, toDate) {
      let result = [...reminders.values()].filter((r) => r.userId === userId);
      if (fromDate) result = result.filter((r) => r.scheduledAt >= fromDate);
      if (toDate) result = result.filter((r) => r.scheduledAt <= toDate);
      return success(result);
    },

    async saveAnalytics(data) {
      analytics.set(contextKey(data.userId, data.certificationId), data);
      return success(undefined);
    },

    async getAnalytics(userId, certificationId) {
      return success(analytics.get(contextKey(userId, certificationId)) ?? null);
    },
  };
}

export const inMemoryWorkflowStore = createInMemoryWorkflowStore();
