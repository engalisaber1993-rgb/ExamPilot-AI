/**
 * Enterprise Learning Workflow Engine — type barrel export.
 */

export {
  MissionTaskType,
  MissionPriority,
  MissionStatus,
  MissionDifficulty,
  ScheduleType,
  StudyAlertType,
  AdaptationTrigger,
  RecommendationType,
  StreakType,
  BurnoutRiskLevel,
  MotivationType,
  PlanGranularity,
  GoalStatus,
  ReminderChannel,
  MISSION_PRIORITY_ORDER,
  DEFAULT_XP_BY_TASK,
} from "./enums";

export type {
  MissionTaskType as MissionTaskTypeValue,
  MissionPriority as MissionPriorityValue,
  MissionStatus as MissionStatusValue,
  MissionDifficulty as MissionDifficultyValue,
  ScheduleType as ScheduleTypeValue,
  StudyAlertType as StudyAlertTypeValue,
  AdaptationTrigger as AdaptationTriggerValue,
  RecommendationType as RecommendationTypeValue,
  StreakType as StreakTypeValue,
  BurnoutRiskLevel as BurnoutRiskLevelValue,
  MotivationType as MotivationTypeValue,
  PlanGranularity as PlanGranularityValue,
  GoalStatus as GoalStatusValue,
  ReminderChannel as ReminderChannelValue,
} from "./enums";

export { WorkflowErrorCode } from "./result";

export type {
  WorkflowServiceResult,
  WorkflowServiceError,
  WorkflowErrorCode as WorkflowErrorCodeType,
} from "./result";

export type {
  TopicPerformance,
  CompletedResourceRef,
  QuestionHistorySummary,
  MistakeBankSummary,
  BookmarkSummary,
  MockExamResultSummary,
  AiRecommendationSnapshot,
  WorkflowContext,
  WorkflowContextPatch,
  WorkflowStateQuery,
} from "./context";

export type {
  MissionTask,
  DailyMission,
  DailyMissionInput,
  MissionTaskUpdate,
} from "./mission";

export type {
  StudyBlock,
  WorkflowDailyPlan,
  WorkflowWeeklyPlan,
  WorkflowMonthlyPlan,
  PlanMilestone,
  ReviewScheduleEntry,
  FlashcardScheduleEntry,
  QuestionScheduleEntry,
  MockExamScheduleEntry,
  WorkflowScheduleBundle,
  StudyPlannerInput,
  StudyPlannerOutput,
  ReviewPlannerInput,
  RevisionSession,
  RevisionItem,
} from "./plan";

export type {
  StudyConsistencyMetrics,
  StreakRecord,
  GoalProgress,
  ReadinessForecastPoint,
  TimeInvestmentBreakdown,
  KnowledgeGrowthMetrics,
  WorkflowAnalytics,
  WorkflowAnalyticsQuery,
} from "./analytics";

export type {
  WorkflowRecommendation,
  AdaptiveRecommendations,
  AdaptiveAdjustment,
  StudyAlert,
  ReadinessForecast,
  BurnoutAssessment,
  BurnoutSignal,
  MotivationMessage,
  StudyReminder,
  StudyGoal,
  ProductivityMetrics,
  AdaptiveSchedulerInput,
  AdaptiveSchedulerOutput,
} from "./recommendation";

export type { IWorkflowStore, IActivityLogStore } from "./store";

export type {
  WorkflowAuthContext,
  IAiBrainWorkflowAdapter,
  IQuestionEngineWorkflowAdapter,
  IUploadCenterWorkflowAdapter,
  IContentEngineWorkflowAdapter,
  IMarketplaceWorkflowAdapter,
  IKnowledgeGraphWorkflowAdapter,
  IEnterpriseDatabaseWorkflowAdapter,
  IPlannerBridgeAdapter,
} from "./integration";

export type {
  IDailyMissionEngine,
  IStudyPlannerEngine,
  IReviewPlannerEngine,
  IRevisionEngine,
  IAdaptiveSchedulerEngine,
  IReminderEngine,
  IProductivityEngine,
  IProgressForecastEngine,
  IGoalTrackingEngine,
  IBurnoutDetectionEngine,
  IMotivationEngine,
  ILearningWorkflowService,
  ILearningWorkflowEngine,
  WorkflowOutput,
  WorkflowConfig,
} from "./services";

export { DEFAULT_WORKFLOW_CONFIG } from "./services";
