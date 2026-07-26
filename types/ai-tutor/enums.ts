/**
 * Enterprise AI Tutor Platform — shared enumerations.
 */

/** Active tutor session lifecycle states. */
export enum TutorSessionStatus {
  ACTIVE = "active",
  PAUSED = "paused",
  COMPLETED = "completed",
  EXPIRED = "expired",
}

/** Explanation depth for context-aware tutoring. */
export enum TutorExplanationDepth {
  CONCISE = "concise",
  STANDARD = "standard",
  DETAILED = "detailed",
}

/** Interaction mode for tutor orchestration. */
export enum TutorInteractionMode {
  QUESTION_REVIEW = "question_review",
  PRACTICE_FEEDBACK = "practice_feedback",
  CONCEPT_EXPLORATION = "concept_exploration",
  WEAK_AREA_REMEDIATION = "weak_area_remediation",
  EXAM_PREP = "exam_prep",
}

/** Weak area severity classification. */
export enum WeakAreaSeverity {
  NONE = "none",
  MILD = "mild",
  MODERATE = "moderate",
  SEVERE = "severe",
}

/** Readiness impact magnitude for a question interaction. */
export enum ReadinessImpactLevel {
  NEGLIGIBLE = "negligible",
  LOW = "low",
  MODERATE = "moderate",
  HIGH = "high",
  CRITICAL = "critical",
}

/** Knowledge graph navigation direction. */
export enum KnowledgeGraphDirection {
  PREREQUISITES = "prerequisites",
  RELATED = "related",
  EXTENSIONS = "extensions",
  CONTRASTS = "contrasts",
}

/** Canonical tutor event names for the event bus. */
export enum TutorEventType {
  SESSION_STARTED = "TutorSessionStarted",
  SESSION_COMPLETED = "TutorSessionCompleted",
  QUESTION_ENRICHED = "TutorQuestionEnriched",
  WEAK_AREA_DETECTED = "TutorWeakAreaDetected",
  RECOMMENDATION_GENERATED = "TutorRecommendationGenerated",
  REVIEW_SCHEDULED = "TutorReviewScheduled",
}

/** Standard error codes across AI Tutor services. */
export const TutorErrorCode = {
  NOT_FOUND: "NOT_FOUND",
  VALIDATION_FAILED: "VALIDATION_FAILED",
  QUESTION_NOT_FOUND: "QUESTION_NOT_FOUND",
  CERTIFICATION_NOT_FOUND: "CERTIFICATION_NOT_FOUND",
  SESSION_NOT_FOUND: "SESSION_NOT_FOUND",
  SESSION_EXPIRED: "SESSION_EXPIRED",
  LANGUAGE_NOT_SUPPORTED: "LANGUAGE_NOT_SUPPORTED",
  ENRICHMENT_FAILED: "ENRICHMENT_FAILED",
  ADAPTER_ERROR: "ADAPTER_ERROR",
  STORE_ERROR: "STORE_ERROR",
  NOT_IMPLEMENTED: "NOT_IMPLEMENTED",
} as const;

export type TutorErrorCode =
  (typeof TutorErrorCode)[keyof typeof TutorErrorCode];
