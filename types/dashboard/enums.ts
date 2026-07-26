/**
 * Enterprise Live Dashboard — enumerations.
 */

export const WidgetId = {
  HERO: "hero",
  TODAYS_MISSION: "todays-mission",
  STUDY_PROGRESS: "study-progress",
  TODAYS_FLASHCARDS: "todays-flashcards",
  TODAYS_QUESTIONS: "todays-questions",
  TODAYS_REVIEWS: "todays-reviews",
  UPCOMING_MOCK_EXAMS: "upcoming-mock-exams",
  WEAK_AREAS: "weak-areas",
  STRONG_AREAS: "strong-areas",
  KNOWLEDGE_MAP: "knowledge-map",
  AI_COACH: "ai-coach",
  STUDY_CALENDAR: "study-calendar",
  RECENT_ACTIVITY: "recent-activity",
  ACHIEVEMENTS: "achievements",
  XP: "xp",
  LEVEL: "level",
  STUDY_STREAK: "study-streak",
  WEEKLY_PROGRESS: "weekly-progress",
  MONTHLY_PROGRESS: "monthly-progress",
  STUDY_TIME: "study-time",
  ACCURACY: "accuracy",
  PREDICTED_EXAM_SCORE: "predicted-exam-score",
  READINESS_SCORE: "readiness-score",
  BURNOUT_RISK: "burnout-risk",
  FOCUS_SCORE: "focus-score",
  LEARNING_VELOCITY: "learning-velocity",
  RECOMMENDED_RESOURCES: "recommended-resources",
  RECOMMENDED_VIDEOS: "recommended-videos",
  RECOMMENDED_COMMUNITY: "recommended-community",
  LATEST_UPLOADS: "latest-uploads",
  OFFICIAL_UPDATES: "official-updates",
  NOTIFICATIONS: "notifications",
  QUICK_ACTIONS: "quick-actions",
  CONTINUE_LEARNING: "continue-learning",
  RESUME_MOCK_EXAM: "resume-mock-exam",
  REVIEW_WEAK_AREAS: "review-weak-areas",
  AI_TUTOR: "ai-tutor",
  UPLOAD_RESOURCE: "upload-resource",
} as const;

export type WidgetIdValue = (typeof WidgetId)[keyof typeof WidgetId];

export const WidgetCategory = {
  OVERVIEW: "overview",
  MISSION: "mission",
  PROGRESS: "progress",
  ASSESSMENT: "assessment",
  RECOMMENDATION: "recommendation",
  ACTIVITY: "activity",
  METRIC: "metric",
  ACTION: "action",
} as const;

export type WidgetCategoryValue = (typeof WidgetCategory)[keyof typeof WidgetCategory];

export const WidgetSize = {
  FULL: "full",
  HALF: "half",
  THIRD: "third",
  QUARTER: "quarter",
  COMPACT: "compact",
} as const;

export type WidgetSizeValue = (typeof WidgetSize)[keyof typeof WidgetSize];

export const WidgetStatus = {
  IDLE: "idle",
  LOADING: "loading",
  SUCCESS: "success",
  EMPTY: "empty",
  ERROR: "error",
} as const;

export type WidgetStatusValue = (typeof WidgetStatus)[keyof typeof WidgetStatus];

export const DashboardEventType = {
  SNAPSHOT_LOADED: "snapshot.loaded",
  SNAPSHOT_REFRESHED: "snapshot.refreshed",
  WIDGET_LOADING: "widget.loading",
  WIDGET_LOADED: "widget.loaded",
  WIDGET_ERROR: "widget.error",
  WIDGET_REFRESH: "widget.refresh",
  LIVE_UPDATE: "live.update",
} as const;

export type DashboardEventTypeValue =
  (typeof DashboardEventType)[keyof typeof DashboardEventType];

export const DashboardErrorCode = {
  ORCHESTRATION_FAILED: "ORCHESTRATION_FAILED",
  WIDGET_FETCH_FAILED: "WIDGET_FETCH_FAILED",
  SERVICE_UNAVAILABLE: "SERVICE_UNAVAILABLE",
  CONTEXT_INVALID: "CONTEXT_INVALID",
} as const;

export type DashboardErrorCodeValue =
  (typeof DashboardErrorCode)[keyof typeof DashboardErrorCode];

export const TrendDirection = {
  UP: "up",
  DOWN: "down",
  STABLE: "stable",
} as const;

export type TrendDirectionValue = (typeof TrendDirection)[keyof typeof TrendDirection];

export const RiskLevel = {
  LOW: "low",
  MODERATE: "moderate",
  HIGH: "high",
  CRITICAL: "critical",
} as const;

export type RiskLevelValue = (typeof RiskLevel)[keyof typeof RiskLevel];
