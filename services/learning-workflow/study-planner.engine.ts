/**
 * Enterprise Learning Workflow Engine — Study Planner Engine.
 */

import type {
  FlashcardScheduleEntry,
  IStudyPlannerEngine,
  IWorkflowStore,
  MockExamScheduleEntry,
  QuestionScheduleEntry,
  ReviewScheduleEntry,
  StudyBlock,
  StudyPlannerInput,
  StudyPlannerOutput,
  WorkflowContext,
  WorkflowDailyPlan,
  WorkflowMonthlyPlan,
  WorkflowScheduleBundle,
  WorkflowWeeklyPlan,
} from "@/types/learning-workflow";
import {
  DEFAULT_WORKFLOW_CONFIG,
  MissionPriority,
  MissionTaskType,
  PlanGranularity,
} from "@/types/learning-workflow";
import {
  computeReviewInterval,
  formatPlanDate,
  resolveDaysUntilExam,
  resolveTaskPriority,
  selectWeakTopics,
} from "./models/planner.model";
import { inMemoryWorkflowStore } from "./store/in-memory-workflow.store";
import {
  addDays,
  failure,
  generateWorkflowId,
  nowIso,
  startOfMonth,
  startOfWeek,
  success,
  validateContext,
} from "./utils/workflow.utils";

export function createStudyPlannerEngine(
  store: IWorkflowStore = inMemoryWorkflowStore
): IStudyPlannerEngine {
  return {
    async generatePlan(context, input) {
      const validationError = validateContext(context);
      if (validationError) return failure(validationError);

      const startDate = input.startDate ? new Date(input.startDate) : new Date();
      const output: StudyPlannerOutput = { generatedAt: nowIso() };

      if (input.granularity === PlanGranularity.DAILY || !input.granularity) {
        output.daily = buildDailyPlan(context, startDate);
        await store.saveDailyPlan(output.daily);
      }

      if (
        input.granularity === PlanGranularity.WEEKLY ||
        input.granularity === PlanGranularity.MONTHLY
      ) {
        output.weekly = buildWeeklyPlan(context, startDate);
        await store.saveWeeklyPlan(output.weekly);
      }

      if (input.granularity === PlanGranularity.MONTHLY) {
        output.monthly = buildMonthlyPlan(context, startDate);
        await store.saveMonthlyPlan(output.monthly);
      }

      const schedule = await buildScheduleBundle(context, input.weeksAhead ?? 4);
      output.schedule = schedule;
      await store.saveReviewSchedule(context.userId, schedule.reviewSchedule);
      await store.saveMockExamSchedule(context.userId, schedule.mockExamSchedule);

      return success(output);
    },

    async generateSchedule(context, horizonDays = 14) {
      const validationError = validateContext(context);
      if (validationError) return failure(validationError);
      const schedule = await buildScheduleBundle(context, Math.ceil(horizonDays / 7));
      return success(schedule);
    },
  };
}

function buildDailyPlan(context: WorkflowContext, date: Date): WorkflowDailyPlan {
  const dateStr = formatPlanDate(date);
  const weakTopics = selectWeakTopics(context, 2);
  const daysUntilExam = resolveDaysUntilExam(context);
  const blocks: StudyBlock[] = [];

  for (const topic of weakTopics) {
    blocks.push({
      id: generateWorkflowId(),
      title: topic.topicName,
      description: `Focus study block for ${topic.topicName}`,
      topicId: topic.topicId,
      domainId: topic.domainId,
      taskType: MissionTaskType.PRACTICE,
      durationMinutes: Math.floor(context.studyTimePerDayMinutes / 2),
      scheduledAt: `${dateStr}T09:00:00.000Z`,
      priority: resolveTaskPriority(true, daysUntilExam) as MissionPriority,
      completed: false,
      rationale: `Weak area — ${topic.accuracy}% accuracy`,
    });
  }

  blocks.push({
    id: generateWorkflowId(),
    title: "Daily Review",
    description: "Spaced repetition review session",
    taskType: MissionTaskType.REVIEW,
    durationMinutes: 20,
    scheduledAt: `${dateStr}T17:00:00.000Z`,
    priority: MissionPriority.MEDIUM,
    completed: false,
    rationale: "Maintain retention through spaced review",
  });

  const totalMinutes = blocks.reduce((sum, b) => sum + b.durationMinutes, 0);
  return {
    date: dateStr,
    certificationId: context.certificationId,
    blocks,
    totalMinutes,
    focusDomains: [...new Set(blocks.map((b) => b.domainId).filter(Boolean))] as string[],
    summary: `${blocks.length} study blocks — ${totalMinutes} minutes`,
  };
}

function buildWeeklyPlan(context: WorkflowContext, startDate: Date): WorkflowWeeklyPlan {
  const weekStart = startOfWeek(startDate);
  const days: WorkflowDailyPlan[] = [];

  for (let i = 0; i < 7; i++) {
    days.push(buildDailyPlan(context, addDays(weekStart, i)));
  }

  const weekEnd = formatPlanDate(addDays(weekStart, 6));
  const totalMinutes = days.reduce((sum, d) => sum + d.totalMinutes, 0);

  return {
    weekStart: formatPlanDate(weekStart),
    weekEnd,
    certificationId: context.certificationId,
    days,
    totalMinutes,
    weeklyGoalMinutes: context.studyTimePerDayMinutes * 7,
    completionTarget: 80,
    summary: `Weekly plan — ${totalMinutes} minutes across 7 days`,
  };
}

function buildMonthlyPlan(context: WorkflowContext, startDate: Date): WorkflowMonthlyPlan {
  const monthStart = startOfMonth(startDate);
  const weeks: WorkflowWeeklyPlan[] = [];

  for (let w = 0; w < 4; w++) {
    weeks.push(buildWeeklyPlan(context, addDays(monthStart, w * 7)));
  }

  const monthEnd = formatPlanDate(addDays(monthStart, 27));
  const totalMinutes = weeks.reduce((sum, w) => sum + w.totalMinutes, 0);

  return {
    monthStart: formatPlanDate(monthStart),
    monthEnd,
    certificationId: context.certificationId,
    weeks,
    milestones: [
      {
        id: generateWorkflowId(),
        title: "Complete weak area coverage",
        targetDate: formatPlanDate(addDays(monthStart, 14)),
        description: "Address all identified weak topics",
        completed: false,
      },
    ],
    totalMinutes,
    summary: `Monthly plan — ${totalMinutes} minutes over 4 weeks`,
  };
}

async function buildScheduleBundle(
  context: WorkflowContext,
  weeksAhead: number
): Promise<WorkflowScheduleBundle> {
  const now = new Date();
  const reviewSchedule: ReviewScheduleEntry[] = [];
  const flashcardSchedule: FlashcardScheduleEntry[] = [];
  const questionSchedule: QuestionScheduleEntry[] = [];
  const mockExamSchedule: MockExamScheduleEntry[] = [];

  for (const topic of context.weakAreas) {
    const interval = computeReviewInterval(0, topic.masteryLevel);
    reviewSchedule.push({
      id: generateWorkflowId(),
      topicId: topic.topicId,
      topicName: topic.topicName,
      nextReviewAt: addDays(now, interval).toISOString(),
      intervalDays: interval,
      repetitionCount: 0,
      lastReviewedAt: topic.lastStudiedAt,
      masteryLevel: topic.masteryLevel,
    });

    flashcardSchedule.push({
      id: generateWorkflowId(),
      topicId: topic.topicId,
      cardCount: 10,
      scheduledAt: addDays(now, 1).toISOString(),
      estimatedMinutes: 15,
      completed: false,
    });

    questionSchedule.push({
      id: generateWorkflowId(),
      topicId: topic.topicId,
      questionCount: 15,
      difficulty: "mixed",
      scheduledAt: addDays(now, 2).toISOString(),
      estimatedMinutes: 25,
      completed: false,
    });
  }

  for (let w = 1; w <= weeksAhead; w++) {
    if (w % 2 === 0) {
      mockExamSchedule.push({
        id: generateWorkflowId(),
        title: `Mock Exam Week ${w}`,
        scheduledAt: addDays(now, w * 7).toISOString(),
        durationMinutes: 90,
        isFullLength: w % 4 === 0,
        completed: false,
      });
    }
  }

  return {
    reviewSchedule,
    flashcardSchedule,
    questionSchedule,
    mockExamSchedule,
    generatedAt: nowIso(),
  };
}

export const studyPlannerEngine = createStudyPlannerEngine();
