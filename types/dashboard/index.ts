/**
 * Enterprise Live Dashboard — type barrel export.
 */

export {
  WidgetId,
  WidgetCategory,
  WidgetSize,
  WidgetStatus,
  DashboardEventType,
  DashboardErrorCode,
  TrendDirection,
  RiskLevel,
} from "./enums";

export type {
  WidgetIdValue,
  WidgetCategoryValue,
  WidgetSizeValue,
  WidgetStatusValue,
  DashboardEventTypeValue,
  DashboardErrorCodeValue,
  TrendDirectionValue,
  RiskLevelValue,
} from "./enums";

export {
  dashboardSuccess,
  dashboardFailure,
  createDashboardError,
} from "./result";

export type {
  DashboardServiceError,
  DashboardServiceResult,
} from "./result";

export type {
  HeroWidgetData,
  MissionTaskItem,
  TodaysMissionWidgetData,
  StudyProgressWidgetData,
  FlashcardItem,
  TodaysFlashcardsWidgetData,
  QuestionItem,
  TodaysQuestionsWidgetData,
  ReviewItem,
  TodaysReviewsWidgetData,
  MockExamItem,
  UpcomingMockExamsWidgetData,
  AreaItem,
  WeakAreasWidgetData,
  StrongAreasWidgetData,
  KnowledgeDomainNode,
  KnowledgeMapWidgetData,
  CoachRecommendation,
  AICoachWidgetData,
  CalendarDayEntry,
  StudyCalendarWidgetData,
  ActivityItem,
  RecentActivityWidgetData,
  AchievementItem,
  AchievementsWidgetData,
  MetricWidgetData,
  XPWidgetData,
  LevelWidgetData,
  StudyStreakWidgetData,
  WeeklyProgressWidgetData,
  MonthlyProgressWidgetData,
  StudyTimeWidgetData,
  AccuracyWidgetData,
  PredictedExamScoreWidgetData,
  ReadinessScoreWidgetData,
  BurnoutRiskWidgetData,
  FocusScoreWidgetData,
  LearningVelocityWidgetData,
  ResourceItem,
  RecommendedResourcesWidgetData,
  RecommendedVideosWidgetData,
  CommunityPostItem,
  RecommendedCommunityWidgetData,
  UploadItem,
  LatestUploadsWidgetData,
  OfficialUpdateItem,
  OfficialUpdatesWidgetData,
  NotificationItem,
  NotificationsWidgetData,
  QuickActionItem,
  QuickActionsWidgetData,
  ContinueLearningWidgetData,
  ResumeMockExamWidgetData,
  ReviewWeakAreasWidgetData,
  AITutorWidgetData,
  UploadResourceWidgetData,
  LiveDashboardSnapshot,
} from "./models";

export type {
  WidgetDataMap,
  WidgetDefinition,
  WidgetInstance,
  WidgetState,
  IWidgetRegistry,
  IWidgetFactory,
} from "./widgets";

export type {
  DashboardContext,
  DashboardRuntimeState,
  DashboardStatePatch,
} from "./state";

export type {
  DashboardEventPayloadMap,
  DashboardEvent,
  DashboardEventHandler,
  IDashboardEventBus,
} from "./events";

export type {
  IDashboardOrchestrator,
  IDashboardService,
  DashboardDependencies,
} from "./services";
