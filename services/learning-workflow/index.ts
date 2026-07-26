/**
 * Enterprise Learning Workflow Engine — module barrel export.
 */

export {
  learningWorkflowService,
  learningWorkflowEngine,
  createLearningWorkflowService,
  createLearningWorkflowEngine,
  type LearningWorkflowDependencies,
} from "./learning-workflow.service";

export { dailyMissionEngine, createDailyMissionEngine } from "./daily-mission.engine";
export { studyPlannerEngine, createStudyPlannerEngine } from "./study-planner.engine";
export { reviewPlannerEngine, createReviewPlannerEngine } from "./review-planner.engine";
export { revisionEngine, createRevisionEngine } from "./revision.engine";
export { adaptiveSchedulerEngine, createAdaptiveSchedulerEngine } from "./adaptive-scheduler.engine";
export { reminderEngine, createReminderEngine } from "./reminder.engine";
export { productivityEngine, createProductivityEngine } from "./productivity.engine";
export { progressForecastEngine, createProgressForecastEngine } from "./progress-forecast.engine";
export { goalTrackingEngine, createGoalTrackingEngine } from "./goal-tracking.engine";
export { burnoutDetectionEngine, createBurnoutDetectionEngine } from "./burnout-detection.engine";
export { motivationEngine, createMotivationEngine } from "./motivation.engine";

export {
  aiBrainWorkflowAdapter,
  createAiBrainWorkflowAdapter,
} from "./adapters/ai-brain.adapter";
export {
  questionEngineWorkflowAdapter,
  createQuestionEngineWorkflowAdapter,
} from "./adapters/question-engine.adapter";
export {
  uploadCenterWorkflowAdapter,
  createUploadCenterWorkflowAdapter,
} from "./adapters/upload-center.adapter";
export {
  contentEngineWorkflowAdapter,
  createContentEngineWorkflowAdapter,
} from "./adapters/content-engine.adapter";

export {
  inMemoryWorkflowStore,
  createInMemoryWorkflowStore,
} from "./store/in-memory-workflow.store";
export {
  inMemoryActivityLogStore,
  createInMemoryActivityLogStore,
} from "./store/in-memory-activity-log.store";

export {
  createServiceError,
  success,
  failure,
  generateWorkflowId,
  nowIso,
  toDateString,
  daysBetween,
  addDays,
  startOfWeek,
  startOfMonth,
  clamp,
  average,
  validateContext,
  WorkflowErrorCode,
} from "./utils/workflow.utils";

export { DEFAULT_WORKFLOW_CONFIG } from "@/types/learning-workflow";
