/** Dashboard feature module — home page widgets and summary cards. */

export { LiveDashboard } from "./live";
export {
  DashboardProvider,
  useDashboardContext,
  useDashboard,
  useWidget,
  useWidgetRefresh,
  WidgetShell,
} from "./live";

export { DashboardV2 } from "./v2";
export {
  HeroV2,
  AnimatedStatisticsV2,
  TodaysMissionV2,
  AICoachV2,
  WeeklyActivityChartV2,
  RecentActivityV2,
  DomainProgressV2,
  AchievementsV2,
  QuickActionsV2,
  GlassPanel,
  MetricCountdown,
  MetricReadiness,
  MetricSpeedometer,
  AnimatedCounter,
} from "./v2";

export { HeroSection } from "./components/hero-section";
export { StatisticsCards } from "./components/statistics-cards";
export { TodaysStudyPlan } from "./components/todays-study-plan";
export { DomainProgress } from "./components/domain-progress";
export { AICoach } from "./components/ai-coach";
export { UpcomingMockExam } from "./components/upcoming-mock-exam";
export { AchievementsPreview } from "./components/achievements-preview";
export { AnimatedGlassCard } from "./components/animated-glass-card";
export { StatCard } from "./components/stat-card";
export { SectionHeader } from "./components/section-header";
export { RecentActivity } from "./components/recent-activity";
export { QuickActions } from "./components/quick-actions";
export { WelcomeCard } from "./components/welcome-card";
export { ProgressCard } from "./components/progress-card";
export { ReadinessScore } from "./components/readiness-score";
export { StudyStreak } from "./components/study-streak";
export { WeakTopics } from "./components/weak-topics";
export { StrongTopics } from "./components/strong-topics";
export { UpcomingStudyPlan } from "./components/upcoming-study-plan";
