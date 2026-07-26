/**
 * Learning Workflow — Prisma-backed workflow store.
 */

import { prisma } from "@/lib/db/prisma";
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
import { createServiceError, failure, success } from "@/services/learning-workflow/utils/workflow.utils";
import { asJsonValue, parsePayload } from "../base/utils";

export const prismaWorkflowStore: IWorkflowStore = {
  async saveContext(context) {
    await prisma.workflowContextRecord.upsert({
      where: {
        userId_certificationId: {
          userId: context.userId,
          certificationId: context.certificationId,
        },
      },
      create: {
        userId: context.userId,
        certificationId: context.certificationId,
        payload: asJsonValue(context),
      },
      update: { payload: asJsonValue(context) },
    });
    return success(undefined);
  },

  async getContext(userId, certificationId) {
    const row = await prisma.workflowContextRecord.findUnique({
      where: { userId_certificationId: { userId, certificationId } },
    });
    return success(row ? parsePayload<WorkflowContext>(row.payload) : null);
  },

  async saveDailyMission(mission) {
    await prisma.workflowDailyMission.upsert({
      where: { missionId: mission.id },
      create: {
        userId: mission.userId,
        missionId: mission.id,
        date: new Date(mission.date),
        payload: asJsonValue(mission),
      },
      update: { payload: asJsonValue(mission) },
    });
    return success(undefined);
  },

  async getDailyMission(userId, date) {
    const row = await prisma.workflowDailyMission.findFirst({
      where: { userId, date: new Date(date) },
    });
    return success(row ? parsePayload<DailyMission>(row.payload) : null);
  },

  async updateMissionTask(missionId, update: MissionTaskUpdate) {
    const row = await prisma.workflowDailyMission.findUnique({ where: { missionId } });
    if (!row) {
      return failure(createServiceError("MISSION_NOT_FOUND", `Mission ${missionId} not found`));
    }
    const mission = parsePayload<DailyMission>(row.payload);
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
    await prisma.workflowDailyMission.update({
      where: { missionId },
      data: { payload: asJsonValue(updated) },
    });
    return success(updated);
  },

  async saveDailyPlan(plan) {
    const planId = `${plan.certificationId}:${plan.date}`;
    await prisma.workflowPlanRecord.upsert({
      where: { planId },
      create: {
        userId: plan.certificationId,
        planId,
        granularity: "daily",
        periodStart: new Date(plan.date),
        payload: asJsonValue(plan),
      },
      update: { payload: asJsonValue(plan) },
    });
    return success(undefined);
  },

  async getDailyPlan(userId, date) {
    const rows = await prisma.workflowPlanRecord.findMany({
      where: { userId, granularity: "daily" },
    });
    const match = rows.find((row) => {
      const plan = parsePayload<WorkflowDailyPlan>(row.payload);
      return plan.date === date;
    });
    return success(match ? parsePayload<WorkflowDailyPlan>(match.payload) : null);
  },

  async saveWeeklyPlan(plan) {
    const planId = `${plan.certificationId}:${plan.weekStart}`;
    await prisma.workflowPlanRecord.upsert({
      where: { planId },
      create: {
        userId: plan.certificationId,
        planId,
        granularity: "weekly",
        periodStart: new Date(plan.weekStart),
        payload: asJsonValue(plan),
      },
      update: { payload: asJsonValue(plan) },
    });
    return success(undefined);
  },

  async getWeeklyPlan(userId, weekStart) {
    const rows = await prisma.workflowPlanRecord.findMany({
      where: { userId, granularity: "weekly" },
    });
    const match = rows.find((row) => {
      const plan = parsePayload<WorkflowWeeklyPlan>(row.payload);
      return plan.weekStart === weekStart;
    });
    return success(match ? parsePayload<WorkflowWeeklyPlan>(match.payload) : null);
  },

  async saveMonthlyPlan(plan) {
    const planId = `${plan.certificationId}:${plan.monthStart}`;
    await prisma.workflowPlanRecord.upsert({
      where: { planId },
      create: {
        userId: plan.certificationId,
        planId,
        granularity: "monthly",
        periodStart: new Date(plan.monthStart),
        payload: asJsonValue(plan),
      },
      update: { payload: asJsonValue(plan) },
    });
    return success(undefined);
  },

  async getMonthlyPlan(userId, monthStart) {
    const rows = await prisma.workflowPlanRecord.findMany({
      where: { userId, granularity: "monthly" },
    });
    const match = rows.find((row) => {
      const plan = parsePayload<WorkflowMonthlyPlan>(row.payload);
      return plan.monthStart === monthStart;
    });
    return success(match ? parsePayload<WorkflowMonthlyPlan>(match.payload) : null);
  },

  async saveReviewSchedule(userId, entries) {
    await prisma.workflowScheduleRecord.upsert({
      where: { userId_type: { userId, type: "review" } },
      create: { userId, type: "review", payload: asJsonValue(entries) },
      update: { payload: asJsonValue(entries) },
    });
    return success(undefined);
  },

  async getReviewSchedule(userId) {
    const row = await prisma.workflowScheduleRecord.findUnique({
      where: { userId_type: { userId, type: "review" } },
    });
    return success(row ? parsePayload<ReviewScheduleEntry[]>(row.payload) : []);
  },

  async saveMockExamSchedule(userId, entries) {
    await prisma.workflowScheduleRecord.upsert({
      where: { userId_type: { userId, type: "mock_exam" } },
      create: { userId, type: "mock_exam", payload: asJsonValue(entries) },
      update: { payload: asJsonValue(entries) },
    });
    return success(undefined);
  },

  async getMockExamSchedule(userId) {
    const row = await prisma.workflowScheduleRecord.findUnique({
      where: { userId_type: { userId, type: "mock_exam" } },
    });
    return success(row ? parsePayload<MockExamScheduleEntry[]>(row.payload) : []);
  },

  async saveGoal(goal) {
    await prisma.workflowGoalRecord.upsert({
      where: { goalId: goal.id },
      create: { userId: goal.userId, goalId: goal.id, payload: asJsonValue(goal) },
      update: { payload: asJsonValue(goal) },
    });
    return success(undefined);
  },

  async getGoalById(goalId) {
    const row = await prisma.workflowGoalRecord.findUnique({ where: { goalId } });
    return success(row ? parsePayload<StudyGoal>(row.payload) : null);
  },

  async getGoals(userId, certificationId) {
    const rows = await prisma.workflowGoalRecord.findMany({ where: { userId } });
    const goals = rows
      .map((row) => parsePayload<StudyGoal>(row.payload))
      .filter((g) => g.certificationId === certificationId);
    return success(goals);
  },

  async updateGoal(goalId, patch) {
    const row = await prisma.workflowGoalRecord.findUnique({ where: { goalId } });
    if (!row) {
      return failure(createServiceError("GOAL_NOT_FOUND", `Goal ${goalId} not found`));
    }
    const goal = parsePayload<StudyGoal>(row.payload);
    const updated = { ...goal, ...patch, id: goalId };
    await prisma.workflowGoalRecord.update({ where: { goalId }, data: { payload: asJsonValue(updated) } });
    return success(updated);
  },

  async saveReminder(reminder) {
    await prisma.workflowReminderRecord.upsert({
      where: { reminderId: reminder.id },
      create: { userId: reminder.userId, reminderId: reminder.id, payload: asJsonValue(reminder) },
      update: { payload: asJsonValue(reminder) },
    });
    return success(undefined);
  },

  async getReminders(userId, fromDate, toDate) {
    const rows = await prisma.workflowReminderRecord.findMany({ where: { userId } });
    let reminders = rows.map((row) => parsePayload<StudyReminder>(row.payload));
    if (fromDate) reminders = reminders.filter((r) => r.scheduledAt >= fromDate);
    if (toDate) reminders = reminders.filter((r) => r.scheduledAt <= toDate);
    return success(reminders);
  },

  async saveAnalytics(analytics) {
    await prisma.workflowAnalyticsRecord.upsert({
      where: {
        userId_certificationId: {
          userId: analytics.userId,
          certificationId: analytics.certificationId,
        },
      },
      create: {
        userId: analytics.userId,
        certificationId: analytics.certificationId,
        payload: asJsonValue(analytics),
      },
      update: { payload: asJsonValue(analytics) },
    });
    return success(undefined);
  },

  async getAnalytics(userId, certificationId) {
    const row = await prisma.workflowAnalyticsRecord.findUnique({
      where: { userId_certificationId: { userId, certificationId } },
    });
    return success(row ? parsePayload<WorkflowAnalytics>(row.payload) : null);
  },
};
