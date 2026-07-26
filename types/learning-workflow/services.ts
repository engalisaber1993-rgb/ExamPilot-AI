/**
 * Enterprise Learning Workflow Engine — service interface contracts.
 * Implementations are injectable; no AI, UI, or API logic in interfaces.
 */

import type { WorkflowAnalytics, WorkflowAnalyticsQuery } from "./analytics";
import type { WorkflowContext, WorkflowContextPatch } from "./context";
import type {
  DailyMission,
  DailyMissionInput,
  MissionTaskUpdate,
} from "./mission";
import type {
  ReviewPlannerInput,
  RevisionSession,
  StudyPlannerInput,
  StudyPlannerOutput,
  WorkflowScheduleBundle,
} from "./plan";
import type { WorkflowServiceResult } from "./result";
import type {
  AdaptiveRecommendations,
  AdaptiveSchedulerInput,
  AdaptiveSchedulerOutput,
  BurnoutAssessment,
  MotivationMessage,
  ProductivityMetrics,
  ReadinessForecast,
  StudyAlert,
  StudyGoal,
  StudyReminder,
  WorkflowRecommendation,
} from "./recommendation";

/** Daily Mission Engine — generates and manages daily study missions. */
export interface IDailyMissionEngine {
  generateMission(
    context: WorkflowContext,
    input?: DailyMissionInput
  ): Promise<WorkflowServiceResult<DailyMission>>;
  updateTask(
    missionId: string,
    update: MissionTaskUpdate
  ): Promise<WorkflowServiceResult<DailyMission>>;
  getMission(
    userId: string,
    date: string
  ): Promise<WorkflowServiceResult<DailyMission | null>>;
  recalculateProgress(
    mission: DailyMission
  ): DailyMission;
}

/** Study Planner Engine — weekly and monthly plan generation. */
export interface IStudyPlannerEngine {
  generatePlan(
    context: WorkflowContext,
    input: StudyPlannerInput
  ): Promise<WorkflowServiceResult<StudyPlannerOutput>>;
  generateSchedule(
    context: WorkflowContext,
    horizonDays?: number
  ): Promise<WorkflowServiceResult<WorkflowScheduleBundle>>;
}

/** Review Planner — spaced repetition review scheduling. */
export interface IReviewPlannerEngine {
  generateReviewSchedule(
    context: WorkflowContext,
    input?: ReviewPlannerInput
  ): Promise<WorkflowServiceResult<import("./plan").ReviewScheduleEntry[]>>;
  getDueReviews(
    userId: string,
    asOfDate?: string
  ): Promise<WorkflowServiceResult<import("./plan").ReviewScheduleEntry[]>>;
  recordReviewCompletion(
    entryId: string,
    masteryLevel: number
  ): Promise<WorkflowServiceResult<import("./plan").ReviewScheduleEntry>>;
}

/** Revision Engine — consolidates mistakes, bookmarks, and weak areas. */
export interface IRevisionEngine {
  generateRevisionSessions(
    context: WorkflowContext,
    maxSessions?: number
  ): Promise<WorkflowServiceResult<RevisionSession[]>>;
  prioritizeRevisionTopics(
    context: WorkflowContext
  ): string[];
}

/** Adaptive Scheduler — adjusts plans based on performance signals. */
export interface IAdaptiveSchedulerEngine {
  analyzeAndAdapt(
    context: WorkflowContext,
    input?: AdaptiveSchedulerInput
  ): Promise<WorkflowServiceResult<AdaptiveSchedulerOutput>>;
  computeAdjustments(
    context: WorkflowContext,
    triggers?: import("./enums").AdaptationTrigger[]
  ): AdaptiveSchedulerOutput;
}

/** Reminder Engine — schedules study alerts and reminders. */
export interface IReminderEngine {
  generateReminders(
    context: WorkflowContext,
    mission: DailyMission
  ): Promise<WorkflowServiceResult<StudyReminder[]>>;
  generateAlerts(
    context: WorkflowContext
  ): Promise<WorkflowServiceResult<StudyAlert[]>>;
  dismissAlert(alertId: string): Promise<WorkflowServiceResult<void>>;
}

/** Productivity Engine — tracks focus and session efficiency. */
export interface IProductivityEngine {
  computeMetrics(
    context: WorkflowContext,
    periodDays?: number
  ): Promise<WorkflowServiceResult<ProductivityMetrics>>;
  suggestOptimalStudyWindow(
    context: WorkflowContext
  ): { startHour: number; endHour: number; rationale: string };
}

/** Progress Forecast Engine — readiness trajectory prediction. */
export interface IProgressForecastEngine {
  forecastReadiness(
    context: WorkflowContext
  ): Promise<WorkflowServiceResult<ReadinessForecast>>;
  projectScore(
    context: WorkflowContext,
    targetDate?: string
  ): Promise<WorkflowServiceResult<number>>;
}

/** Goal Tracking Engine — monitors and updates study goals. */
export interface IGoalTrackingEngine {
  createGoal(
    goal: Omit<StudyGoal, "id" | "createdAt" | "updatedAt">
  ): Promise<WorkflowServiceResult<StudyGoal>>;
  updateGoalProgress(
    goalId: string,
    increment: number
  ): Promise<WorkflowServiceResult<StudyGoal>>;
  evaluateGoals(
    context: WorkflowContext
  ): Promise<WorkflowServiceResult<import("./analytics").GoalProgress[]>>;
  syncGoalsFromContext(
    context: WorkflowContext
  ): Promise<WorkflowServiceResult<StudyGoal[]>>;
}

/** Burnout Detection Engine — monitors study load and stress. */
export interface IBurnoutDetectionEngine {
  assess(
    context: WorkflowContext
  ): Promise<WorkflowServiceResult<BurnoutAssessment>>;
  shouldRecommendRest(
    context: WorkflowContext
  ): boolean;
  computeStressScore(context: WorkflowContext): number;
}

/** Motivation Engine — generates encouragement and milestone messages. */
export interface IMotivationEngine {
  generateMessage(
    context: WorkflowContext,
    analytics?: WorkflowAnalytics
  ): Promise<WorkflowServiceResult<MotivationMessage>>;
  generateStreakMessage(
    streakDays: number
  ): MotivationMessage;
  generateMilestoneMessage(
    milestone: string
  ): MotivationMessage;
}

/** Learning Workflow Service — top-level orchestrator facade. */
export interface ILearningWorkflowService {
  /** Build or refresh workflow context from inputs. */
  buildContext(
    base: Pick<WorkflowContext, "userId" | "certificationId"> &
      Partial<WorkflowContext>
  ): WorkflowContext;

  /** Patch existing context with incremental updates. */
  patchContext(
    context: WorkflowContext,
    patch: WorkflowContextPatch
  ): WorkflowContext;

  /** Generate full workflow output bundle. */
  orchestrate(
    context: WorkflowContext
  ): Promise<WorkflowServiceResult<WorkflowOutput>>;

  /** Retrieve analytics snapshot. */
  getAnalytics(
    query: WorkflowAnalyticsQuery
  ): Promise<WorkflowServiceResult<WorkflowAnalytics>>;

  /** Generate smart recommendations. */
  getRecommendations(
    context: WorkflowContext
  ): Promise<WorkflowServiceResult<WorkflowRecommendation[]>>;

  /** Sub-engines exposed for direct access. */
  dailyMission: IDailyMissionEngine;
  studyPlanner: IStudyPlannerEngine;
  reviewPlanner: IReviewPlannerEngine;
  revision: IRevisionEngine;
  adaptiveScheduler: IAdaptiveSchedulerEngine;
  reminder: IReminderEngine;
  productivity: IProductivityEngine;
  progressForecast: IProgressForecastEngine;
  goalTracking: IGoalTrackingEngine;
  burnoutDetection: IBurnoutDetectionEngine;
  motivation: IMotivationEngine;
}

/** Top-level learning workflow engine facade (alias). */
export type ILearningWorkflowEngine = ILearningWorkflowService;

/** Complete workflow orchestration output. */
export type WorkflowOutput = {
  dailyMission: DailyMission;
  weeklyPlan?: import("./plan").WorkflowWeeklyPlan;
  monthlyPlan?: import("./plan").WorkflowMonthlyPlan;
  schedule: WorkflowScheduleBundle;
  recommendations: AdaptiveRecommendations;
  alerts: StudyAlert[];
  readinessForecast: ReadinessForecast;
  analytics: WorkflowAnalytics;
  motivation: MotivationMessage;
  burnoutAssessment: BurnoutAssessment;
  generatedAt: string;
};

/** Workflow engine configuration. */
export type WorkflowConfig = {
  maxDailyTasks: number;
  defaultReviewIntervalDays: number;
  burnoutThreshold: number;
  restDayFrequency: number;
  mockExamIntervalDays: number;
  xpMultiplier: number;
  forecastHorizonDays: number;
};

export const DEFAULT_WORKFLOW_CONFIG: WorkflowConfig = {
  maxDailyTasks: 8,
  defaultReviewIntervalDays: 3,
  burnoutThreshold: 75,
  restDayFrequency: 7,
  mockExamIntervalDays: 14,
  xpMultiplier: 1.0,
  forecastHorizonDays: 30,
};
