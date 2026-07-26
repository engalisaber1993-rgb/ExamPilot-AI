/**
 * Enterprise Learning Workflow Engine — persistence store interfaces.
 */

import type { WorkflowAnalytics } from "./analytics";
import type { WorkflowContext } from "./context";
import type { StudyGoal } from "./recommendation";
import type { DailyMission, MissionTaskUpdate } from "./mission";
import type {
  MockExamScheduleEntry,
  ReviewScheduleEntry,
  WorkflowDailyPlan,
  WorkflowMonthlyPlan,
  WorkflowWeeklyPlan,
} from "./plan";
import type { WorkflowServiceResult } from "./result";
import type { StudyReminder } from "./recommendation";

/** Workflow state persistence contract. */
export interface IWorkflowStore {
  saveContext(context: WorkflowContext): Promise<WorkflowServiceResult<void>>;
  getContext(
    userId: string,
    certificationId: string
  ): Promise<WorkflowServiceResult<WorkflowContext | null>>;

  saveDailyMission(mission: DailyMission): Promise<WorkflowServiceResult<void>>;
  getDailyMission(
    userId: string,
    date: string
  ): Promise<WorkflowServiceResult<DailyMission | null>>;
  updateMissionTask(
    missionId: string,
    update: MissionTaskUpdate
  ): Promise<WorkflowServiceResult<DailyMission>>;

  saveDailyPlan(plan: WorkflowDailyPlan): Promise<WorkflowServiceResult<void>>;
  getDailyPlan(
    userId: string,
    date: string
  ): Promise<WorkflowServiceResult<WorkflowDailyPlan | null>>;

  saveWeeklyPlan(plan: WorkflowWeeklyPlan): Promise<WorkflowServiceResult<void>>;
  getWeeklyPlan(
    userId: string,
    weekStart: string
  ): Promise<WorkflowServiceResult<WorkflowWeeklyPlan | null>>;

  saveMonthlyPlan(plan: WorkflowMonthlyPlan): Promise<WorkflowServiceResult<void>>;
  getMonthlyPlan(
    userId: string,
    monthStart: string
  ): Promise<WorkflowServiceResult<WorkflowMonthlyPlan | null>>;

  saveReviewSchedule(
    userId: string,
    entries: ReviewScheduleEntry[]
  ): Promise<WorkflowServiceResult<void>>;
  getReviewSchedule(
    userId: string
  ): Promise<WorkflowServiceResult<ReviewScheduleEntry[]>>;

  saveMockExamSchedule(
    userId: string,
    entries: MockExamScheduleEntry[]
  ): Promise<WorkflowServiceResult<void>>;
  getMockExamSchedule(
    userId: string
  ): Promise<WorkflowServiceResult<MockExamScheduleEntry[]>>;

  saveGoal(goal: StudyGoal): Promise<WorkflowServiceResult<void>>;
  getGoalById(goalId: string): Promise<WorkflowServiceResult<StudyGoal | null>>;
  getGoals(
    userId: string,
    certificationId: string
  ): Promise<WorkflowServiceResult<StudyGoal[]>>;
  updateGoal(
    goalId: string,
    patch: Partial<StudyGoal>
  ): Promise<WorkflowServiceResult<StudyGoal>>;

  saveReminder(reminder: StudyReminder): Promise<WorkflowServiceResult<void>>;
  getReminders(
    userId: string,
    fromDate?: string,
    toDate?: string
  ): Promise<WorkflowServiceResult<StudyReminder[]>>;

  saveAnalytics(analytics: WorkflowAnalytics): Promise<WorkflowServiceResult<void>>;
  getAnalytics(
    userId: string,
    certificationId: string
  ): Promise<WorkflowServiceResult<WorkflowAnalytics | null>>;
}

/** Activity log for streak and consistency tracking. */
export interface IActivityLogStore {
  recordActivity(
    userId: string,
    date: string,
    minutesStudied: number
  ): Promise<WorkflowServiceResult<void>>;
  getActivityDates(
    userId: string,
    fromDate: string,
    toDate: string
  ): Promise<WorkflowServiceResult<{ date: string; minutes: number }[]>>;
}
