/**
 * Enterprise Question Engine — enumerated domain values.
 * Certification-agnostic; supports any program, course, or subject.
 */

/** Supported question formats across all assessment contexts. */
export const QuestionType = {
  SINGLE_CHOICE: "single_choice",
  MULTIPLE_CHOICE: "multiple_choice",
  TRUE_FALSE: "true_false",
  FILL_BLANK: "fill_blank",
  MATCHING: "matching",
  ORDERING: "ordering",
  DRAG_DROP: "drag_drop",
  HOTSPOT: "hotspot",
  CASE_STUDY: "case_study",
  SCENARIO: "scenario",
  CALCULATION: "calculation",
  ESSAY: "essay",
  IMAGE_BASED: "image_based",
  TABLE_BASED: "table_based",
} as const;

export type QuestionType =
  (typeof QuestionType)[keyof typeof QuestionType];

/** Granular difficulty scale aligned with enterprise DB schema. */
export const QuestionDifficulty = {
  VERY_EASY: "very_easy",
  EASY: "easy",
  MEDIUM: "medium",
  HARD: "hard",
  VERY_HARD: "very_hard",
  EXPERT: "expert",
} as const;

export type QuestionDifficulty =
  (typeof QuestionDifficulty)[keyof typeof QuestionDifficulty];

/** Question ownership and publishing visibility. */
export const QuestionVisibility = {
  PRIVATE: "private",
  COMMUNITY: "community",
  OFFICIAL: "official",
  ORGANIZATION: "organization",
} as const;

export type QuestionVisibility =
  (typeof QuestionVisibility)[keyof typeof QuestionVisibility];

/** Question lifecycle status. */
export const QuestionStatus = {
  DRAFT: "draft",
  REVIEW: "review",
  PUBLISHED: "published",
  ARCHIVED: "archived",
  DEPRECATED: "deprecated",
} as const;

export type QuestionStatus =
  (typeof QuestionStatus)[keyof typeof QuestionStatus];

/** Question provenance source. */
export const QuestionSource = {
  OFFICIAL: "official",
  COMMUNITY: "community",
  AI_GENERATED: "ai_generated",
  IMPORTED: "imported",
  UPLOAD: "upload",
  MANUAL: "manual",
} as const;

export type QuestionSource =
  (typeof QuestionSource)[keyof typeof QuestionSource];

/** Text direction for bilingual display. */
export const TextDirection = {
  LTR: "ltr",
  RTL: "rtl",
} as const;

export type TextDirection =
  (typeof TextDirection)[keyof typeof TextDirection];

/** Practice session mode. */
export const PracticeMode = {
  BY_TOPIC: "by_topic",
  BY_DIFFICULTY: "by_difficulty",
  BY_WEAK_AREA: "by_weak_area",
  RANDOM: "random",
  BOOKMARKED: "bookmarked",
  MISTAKE_BANK: "mistake_bank",
  RECENTLY_INCORRECT: "recently_incorrect",
  TIMED: "timed",
  UNTIMED: "untimed",
} as const;

export type PracticeMode =
  (typeof PracticeMode)[keyof typeof PracticeMode];

/** Mock exam simulation mode. */
export const MockExamMode = {
  OFFICIAL_SIMULATION: "official_simulation",
  CUSTOM: "custom",
  RANDOM: "random",
  ADAPTIVE: "adaptive",
  TIMED: "timed",
  RETAKE_WRONG: "retake_wrong",
} as const;

export type MockExamMode =
  (typeof MockExamMode)[keyof typeof MockExamMode];

/** Exam session lifecycle. */
export const ExamSessionStatus = {
  NOT_STARTED: "not_started",
  IN_PROGRESS: "in_progress",
  PAUSED: "paused",
  COMPLETED: "completed",
  ABANDONED: "abandoned",
  REVIEW: "review",
} as const;

export type ExamSessionStatus =
  (typeof ExamSessionStatus)[keyof typeof ExamSessionStatus];

/** Adaptive exam algorithm strategy. */
export const AdaptiveStrategy = {
  CAT: "cat",
  WEIGHTED: "weighted",
  MASTERY_BASED: "mastery_based",
  DIAGNOSTIC: "diagnostic",
} as const;

export type AdaptiveStrategy =
  (typeof AdaptiveStrategy)[keyof typeof AdaptiveStrategy];

/** Scoring strategy for assessments. */
export const ScoringStrategy = {
  STANDARD: "standard",
  PARTIAL_CREDIT: "partial_credit",
  NEGATIVE_MARKING: "negative_marking",
  WEIGHTED: "weighted",
  ADAPTIVE: "adaptive",
} as const;

export type ScoringStrategy =
  (typeof ScoringStrategy)[keyof typeof ScoringStrategy];

/** Analytics time granularity. */
export const AnalyticsPeriod = {
  DAILY: "daily",
  WEEKLY: "weekly",
  MONTHLY: "monthly",
  ALL_TIME: "all_time",
} as const;

export type AnalyticsPeriod =
  (typeof AnalyticsPeriod)[keyof typeof AnalyticsPeriod];

/** Duplicate detection match confidence. */
export const DuplicateMatchLevel = {
  EXACT: "exact",
  HIGH: "high",
  MEDIUM: "medium",
  LOW: "low",
} as const;

export type DuplicateMatchLevel =
  (typeof DuplicateMatchLevel)[keyof typeof DuplicateMatchLevel];
