/** Enterprise Live Dashboard — feature barrel export. */

export { LiveDashboard } from "./live-dashboard";
export { DashboardProvider, useDashboardContext } from "./context/dashboard-context";
export { useDashboard, useWidget, useWidgetRefresh } from "./hooks/use-dashboard";
export { WidgetShell } from "./components/widget-shell";

export { HeroWidget } from "./components/widgets/hero-widget";
export {
  TodaysMissionWidget,
  TodaysFlashcardsWidget,
  TodaysQuestionsWidget,
  TodaysReviewsWidget,
} from "./components/widgets/mission-widgets";
export {
  StudyProgressWidget,
  WeakAreasWidget,
  StrongAreasWidget,
  KnowledgeMapWidget,
  UpcomingMockExamsWidget,
} from "./components/widgets/progress-widgets";
export {
  AICoachWidget,
  RecommendedResourcesWidget,
  RecommendedVideosWidget,
  RecommendedCommunityWidget,
  LatestUploadsWidget,
  OfficialUpdatesWidget,
  NotificationsWidget,
} from "./components/widgets/recommendation-widgets";
export {
  XPWidget,
  LevelWidget,
  StudyStreakWidget,
  StudyTimeWidget,
  AccuracyWidget,
  PredictedExamScoreWidget,
  ReadinessScoreWidget,
  BurnoutRiskWidget,
  FocusScoreWidget,
  LearningVelocityWidget,
  WeeklyProgressWidget,
  MonthlyProgressWidget,
  MetricsGrid,
  InsightsGrid,
} from "./components/widgets/metric-widgets";
export {
  RecentActivityWidget,
  AchievementsWidget,
  StudyCalendarWidget,
  QuickActionsWidget,
  ContinueLearningWidget,
  ResumeMockExamWidget,
  ReviewWeakAreasWidget,
  AITutorWidget,
  UploadResourceWidget,
} from "./components/widgets/activity-widgets";
