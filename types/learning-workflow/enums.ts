/**
 * Enterprise Learning Workflow Engine — domain enumerations.
 */

/** Daily mission task categories. */
export const MissionTaskType = {
  READ: "read",
  WATCH: "watch",
  PRACTICE: "practice",
  REVIEW: "review",
  FLASHCARDS: "flashcards",
  MOCK_EXAM: "mock_exam",
  REST: "rest",
  AI_TUTOR: "ai_tutor",
  KNOWLEDGE_REVIEW: "knowledge_review",
} as const;

export type MissionTaskType =
  (typeof MissionTaskType)[keyof typeof MissionTaskType];

/** Mission priority levels. */
export const MissionPriority = {
  CRITICAL: "critical",
  HIGH: "high",
  MEDIUM: "medium",
  LOW: "low",
} as const;

export type MissionPriority =
  (typeof MissionPriority)[keyof typeof MissionPriority];

/** Mission lifecycle status. */
export const MissionStatus = {
  PENDING: "pending",
  IN_PROGRESS: "in_progress",
  COMPLETED: "completed",
  SKIPPED: "skipped",
  DEFERRED: "deferred",
} as const;

export type MissionStatus =
  (typeof MissionStatus)[keyof typeof MissionStatus];

/** Mission difficulty band. */
export const MissionDifficulty = {
  EASY: "easy",
  MEDIUM: "medium",
  HARD: "hard",
} as const;

export type MissionDifficulty =
  (typeof MissionDifficulty)[keyof typeof MissionDifficulty];

/** Scheduled activity categories. */
export const ScheduleType = {
  REVIEW: "review",
  FLASHCARD: "flashcard",
  QUESTION: "question",
  MOCK_EXAM: "mock_exam",
} as const;

export type ScheduleType =
  (typeof ScheduleType)[keyof typeof ScheduleType];

/** Study alert categories. */
export const StudyAlertType = {
  STUDY_REMINDER: "study_reminder",
  DEADLINE: "deadline",
  BURNOUT_WARNING: "burnout_warning",
  STREAK_RISK: "streak_risk",
  GOAL_MISSED: "goal_missed",
  MOCK_EXAM_DUE: "mock_exam_due",
  REVIEW_DUE: "review_due",
  ADAPTIVE_ADJUSTMENT: "adaptive_adjustment",
} as const;

export type StudyAlertType =
  (typeof StudyAlertType)[keyof typeof StudyAlertType];

/** Triggers that drive adaptive plan adjustments. */
export const AdaptationTrigger = {
  ACCURACY: "accuracy",
  TIME: "time",
  WEAK_TOPICS: "weak_topics",
  SKIPPED_SESSIONS: "skipped_sessions",
  MISSED_GOALS: "missed_goals",
  EXAM_COUNTDOWN: "exam_countdown",
  STRESS_LEVEL: "stress_level",
  CONSISTENCY: "consistency",
} as const;

export type AdaptationTrigger =
  (typeof AdaptationTrigger)[keyof typeof AdaptationTrigger];

/** Smart recommendation categories. */
export const RecommendationType = {
  TOPIC: "topic",
  RESOURCE: "resource",
  QUESTION: "question",
  FLASHCARD: "flashcard",
  VIDEO: "video",
  NOTES: "notes",
  COMMUNITY: "community",
  OFFICIAL: "official",
} as const;

export type RecommendationType =
  (typeof RecommendationType)[keyof typeof RecommendationType];

/** Streak tracking granularity. */
export const StreakType = {
  DAILY: "daily",
  WEEKLY: "weekly",
  MONTHLY: "monthly",
} as const;

export type StreakType =
  (typeof StreakType)[keyof typeof StreakType];

/** Burnout risk severity. */
export const BurnoutRiskLevel = {
  LOW: "low",
  MODERATE: "moderate",
  HIGH: "high",
  CRITICAL: "critical",
} as const;

export type BurnoutRiskLevel =
  (typeof BurnoutRiskLevel)[keyof typeof BurnoutRiskLevel];

/** Motivation message categories. */
export const MotivationType = {
  ENCOURAGEMENT: "encouragement",
  MILESTONE: "milestone",
  STREAK: "streak",
  CHALLENGE: "challenge",
  REST: "rest",
} as const;

export type MotivationType =
  (typeof MotivationType)[keyof typeof MotivationType];

/** Plan granularity for study planner. */
export const PlanGranularity = {
  DAILY: "daily",
  WEEKLY: "weekly",
  MONTHLY: "monthly",
} as const;

export type PlanGranularity =
  (typeof PlanGranularity)[keyof typeof PlanGranularity];

/** Goal tracking status. */
export const GoalStatus = {
  ON_TRACK: "on_track",
  AT_RISK: "at_risk",
  BEHIND: "behind",
  ACHIEVED: "achieved",
  MISSED: "missed",
} as const;

export type GoalStatus =
  (typeof GoalStatus)[keyof typeof GoalStatus];

/** Reminder delivery channel (contract only — no delivery implementation). */
export const ReminderChannel = {
  IN_APP: "in_app",
  EMAIL: "email",
  PUSH: "push",
} as const;

export type ReminderChannel =
  (typeof ReminderChannel)[keyof typeof ReminderChannel];

/** Priority order for mission scheduling. */
export const MISSION_PRIORITY_ORDER: MissionPriority[] = [
  MissionPriority.CRITICAL,
  MissionPriority.HIGH,
  MissionPriority.MEDIUM,
  MissionPriority.LOW,
];

/** Default XP rewards by mission task type. */
export const DEFAULT_XP_BY_TASK: Record<MissionTaskType, number> = {
  [MissionTaskType.READ]: 15,
  [MissionTaskType.WATCH]: 20,
  [MissionTaskType.PRACTICE]: 30,
  [MissionTaskType.REVIEW]: 25,
  [MissionTaskType.FLASHCARDS]: 20,
  [MissionTaskType.MOCK_EXAM]: 50,
  [MissionTaskType.REST]: 5,
  [MissionTaskType.AI_TUTOR]: 35,
  [MissionTaskType.KNOWLEDGE_REVIEW]: 25,
};
