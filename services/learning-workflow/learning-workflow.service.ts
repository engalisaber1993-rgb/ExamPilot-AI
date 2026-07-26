/**
 * Enterprise Learning Workflow Engine — top-level orchestrator service.
 */

import type {
  ILearningWorkflowService,
  IWorkflowStore,
  WorkflowAnalyticsQuery,
  WorkflowConfig,
  WorkflowContext,
  WorkflowContextPatch,
  WorkflowOutput,
  WorkflowRecommendation,
} from "@/types/learning-workflow";
import { DEFAULT_WORKFLOW_CONFIG, PlanGranularity } from "@/types/learning-workflow";
import { adaptiveSchedulerEngine } from "./adaptive-scheduler.engine";
import { burnoutDetectionEngine } from "./burnout-detection.engine";
import { dailyMissionEngine } from "./daily-mission.engine";
import { goalTrackingEngine } from "./goal-tracking.engine";
import { motivationEngine } from "./motivation.engine";
import { buildAnalyticsSnapshot } from "./models/analytics.model";
import { resolveDaysUntilExam } from "./models/planner.model";
import { productivityEngine } from "./productivity.engine";
import { progressForecastEngine } from "./progress-forecast.engine";
import { reminderEngine } from "./reminder.engine";
import { reviewPlannerEngine } from "./review-planner.engine";
import { revisionEngine } from "./revision.engine";
import { studyPlannerEngine } from "./study-planner.engine";
import { inMemoryWorkflowStore } from "./store/in-memory-workflow.store";
import {
  createServiceError,
  failure,
  nowIso,
  success,
  validateContext,
} from "./utils/workflow.utils";

export type LearningWorkflowDependencies = {
  store?: IWorkflowStore;
  config?: WorkflowConfig;
};

export function createLearningWorkflowService(
  deps: LearningWorkflowDependencies = {}
): ILearningWorkflowService {
  const store = deps.store ?? inMemoryWorkflowStore;
  const config = deps.config ?? DEFAULT_WORKFLOW_CONFIG;

  return {
    dailyMission: dailyMissionEngine,
    studyPlanner: studyPlannerEngine,
    reviewPlanner: reviewPlannerEngine,
    revision: revisionEngine,
    adaptiveScheduler: adaptiveSchedulerEngine,
    reminder: reminderEngine,
    productivity: productivityEngine,
    progressForecast: progressForecastEngine,
    goalTracking: goalTrackingEngine,
    burnoutDetection: burnoutDetectionEngine,
    motivation: motivationEngine,

    buildContext(base) {
      return {
        weakAreas: [],
        strongAreas: [],
        completedResources: [],
        questionHistory: {
          totalAttempts: 0,
          correctCount: 0,
          accuracy: 0,
          averageTimeSeconds: 0,
          recentTopicIds: [],
        },
        mistakeBank: { totalMistakes: 0, unresolvedCount: 0, topicIds: [] },
        bookmarks: { totalBookmarks: 0, topicIds: [], recentBookmarkIds: [] },
        mockExamResults: [],
        aiRecommendations: {
          topicIds: [],
          resourceIds: [],
          rationale: "",
          capturedAt: nowIso(),
        },
        learningResources: [],
        studyTimePerDayMinutes: base.studyTimePerDayMinutes ?? 60,
        targetScore: base.targetScore ?? 80,
        currentReadiness: base.currentReadiness ?? 0,
        examDate: base.examDate ?? new Date().toISOString(),
        certificationMetadata: base.certificationMetadata ?? {
          id: base.certificationId,
          slug: base.certificationId,
          name: base.certificationId,
          shortName: base.certificationId,
          description: "",
        },
        daysUntilExam: base.daysUntilExam,
        ...base,
      } as WorkflowContext;
    },

    patchContext(context, patch) {
      const updated = { ...context, ...patch };
      updated.daysUntilExam = resolveDaysUntilExam(updated);
      return updated;
    },

    async orchestrate(context) {
      const validationError = validateContext(context);
      if (validationError) return failure(validationError);

      await store.saveContext(context);

      const missionResult = await dailyMissionEngine.generateMission(context);
      if (!missionResult.success) return failure(missionResult.error);

      const planResult = await studyPlannerEngine.generatePlan(context, {
        granularity: PlanGranularity.WEEKLY,
      });
      if (!planResult.success) return failure(planResult.error);

      const scheduleResult = await studyPlannerEngine.generateSchedule(context);
      if (!scheduleResult.success) return failure(scheduleResult.error);

      const adaptResult = await adaptiveSchedulerEngine.analyzeAndAdapt(context);
      if (!adaptResult.success) return failure(adaptResult.error);

      const alertResult = await reminderEngine.generateAlerts(context);
      const alerts = alertResult.success ? alertResult.data : [];

      await reminderEngine.generateReminders(context, missionResult.data);

      const forecastResult = await progressForecastEngine.forecastReadiness(context);
      if (!forecastResult.success) return failure(forecastResult.error);

      const analytics = await buildAnalyticsSnapshot(context);
      await store.saveAnalytics(analytics);

      const motivationResult = await motivationEngine.generateMessage(context, analytics);
      const motivation = motivationResult.success
        ? motivationResult.data
        : {
            id: "default",
            type: "encouragement" as const,
            title: "Study On",
            message: "Keep making progress",
            generatedAt: nowIso(),
          };

      const burnoutResult = await burnoutDetectionEngine.assess(context);
      const burnoutAssessment = burnoutResult.success
        ? burnoutResult.data
        : {
            riskLevel: "low" as const,
            score: 0,
            signals: [],
            recommendedRestDays: 0,
            suggestedActions: [],
            assessedAt: nowIso(),
          };

      const output: WorkflowOutput = {
        dailyMission: missionResult.data,
        weeklyPlan: planResult.data.weekly,
        monthlyPlan: planResult.data.monthly,
        schedule: scheduleResult.data,
        recommendations: adaptResult.data.recommendations,
        alerts: [...adaptResult.data.alerts, ...alerts],
        readinessForecast: forecastResult.data,
        analytics,
        motivation,
        burnoutAssessment,
        generatedAt: nowIso(),
      };

      return success(output);
    },

    async getAnalytics(query) {
      const stored = await store.getAnalytics(query.userId, query.certificationId);
      if (stored.success && stored.data) return success(stored.data);

      const contextResult = await store.getContext(query.userId, query.certificationId);
      if (!contextResult.success || !contextResult.data) {
        return failure(
          createServiceError("NOT_FOUND", "No workflow context found for analytics")
        );
      }

      const analytics = await buildAnalyticsSnapshot(
        contextResult.data,
        undefined,
        query.periodDays
      );
      return success(analytics);
    },

    async getRecommendations(context) {
      const adaptResult = adaptiveSchedulerEngine.computeAdjustments(context);
      return success(adaptResult.recommendations.recommendations);
    },
  };
}

/** Default singleton instance. */
export const learningWorkflowService = createLearningWorkflowService();

/** Alias for engine facade pattern consistency. */
export const learningWorkflowEngine = learningWorkflowService;

export function createLearningWorkflowEngine(
  deps?: LearningWorkflowDependencies
): ILearningWorkflowService {
  return createLearningWorkflowService(deps);
}
