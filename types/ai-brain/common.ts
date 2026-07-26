/** Shared primitives for the AI Brain — certification-agnostic. */

export type LearningStyle =
  | "visual"
  | "auditory"
  | "reading"
  | "kinesthetic"
  | "mixed";

export type ProficiencyLevel =
  | "beginner"
  | "intermediate"
  | "advanced"
  | "expert";

export type ContentType =
  | "lesson"
  | "practice"
  | "flashcard"
  | "mock_exam"
  | "review"
  | "video"
  | "reading";

export type StudyActivityType =
  | "question_answered"
  | "lesson_completed"
  | "mock_exam_taken"
  | "flashcard_reviewed"
  | "mistake_reviewed"
  | "study_session";

export type PriorityLevel = "critical" | "high" | "medium" | "low";

export type RiskLevel = "low" | "moderate" | "high" | "critical";

export type ConfidenceLevel = "low" | "moderate" | "high" | "very_high";

export type RecommendationCategory =
  | "study_today"
  | "review"
  | "practice"
  | "mock_exam"
  | "break"
  | "maintenance";

export type PlanGranularity = "daily" | "weekly" | "monthly";

export type EducationLevel =
  | "school"
  | "undergraduate"
  | "graduate"
  | "professional"
  | "certification"
  | "language"
  | "custom";

export type ContentSource =
  | "platform"
  | "uploaded"
  | "external"
  | "generated";
