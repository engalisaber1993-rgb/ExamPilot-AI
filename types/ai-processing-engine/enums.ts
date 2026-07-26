/**
 * AI Processing Engine — enumerated domain values.
 */

/** AI pipeline stage identifiers. */
export const AiProcessingStage = {
  LANGUAGE_DETECTION: "language_detection",
  CONTENT_SEGMENTATION: "content_segmentation",
  TOPIC_DETECTION: "topic_detection",
  KNOWLEDGE_GRAPH: "knowledge_graph",
  KEYWORD_EXTRACTION: "keyword_extraction",
  DIFFICULTY_ANALYSIS: "difficulty_analysis",
  SUMMARY_GENERATION: "summary_generation",
  FLASHCARD_GENERATION: "flashcard_generation",
  QUESTION_GENERATION: "question_generation",
  MOCK_EXAM_GENERATION: "mock_exam_generation",
  STUDY_PLAN_GENERATION: "study_plan_generation",
  TRANSLATION: "translation",
  PUBLISHING: "publishing",
} as const;

export type AiProcessingStage =
  (typeof AiProcessingStage)[keyof typeof AiProcessingStage];

/** Ordered AI processing pipeline stages. */
export const AI_PROCESSING_PIPELINE_ORDER: readonly AiProcessingStage[] = [
  AiProcessingStage.LANGUAGE_DETECTION,
  AiProcessingStage.CONTENT_SEGMENTATION,
  AiProcessingStage.TOPIC_DETECTION,
  AiProcessingStage.KNOWLEDGE_GRAPH,
  AiProcessingStage.KEYWORD_EXTRACTION,
  AiProcessingStage.DIFFICULTY_ANALYSIS,
  AiProcessingStage.SUMMARY_GENERATION,
  AiProcessingStage.FLASHCARD_GENERATION,
  AiProcessingStage.QUESTION_GENERATION,
  AiProcessingStage.MOCK_EXAM_GENERATION,
  AiProcessingStage.STUDY_PLAN_GENERATION,
  AiProcessingStage.TRANSLATION,
  AiProcessingStage.PUBLISHING,
] as const;

/** AI processing lifecycle status. */
export const AiProcessingStatus = {
  QUEUED: "queued",
  PROCESSING: "processing",
  COMPLETED: "completed",
  FAILED: "failed",
  NEEDS_REVIEW: "needs_review",
  PARTIAL: "partial",
} as const;

export type AiProcessingStatus =
  (typeof AiProcessingStatus)[keyof typeof AiProcessingStatus];

/** Supported AI provider identifiers. */
export const AiProviderType = {
  OPENAI: "openai",
  ANTHROPIC: "anthropic",
  GOOGLE_GEMINI: "google_gemini",
  AZURE_OPENAI: "azure_openai",
  LOCAL: "local",
  STUB: "stub",
} as const;

export type AiProviderType =
  (typeof AiProviderType)[keyof typeof AiProviderType];

/** Model capability flags for provider routing. */
export const AiModelCapability = {
  TEXT_GENERATION: "text_generation",
  EMBEDDINGS: "embeddings",
  CLASSIFICATION: "classification",
  TRANSLATION: "translation",
  SUMMARIZATION: "summarization",
  QUESTION_ANSWERING: "question_answering",
  STRUCTURED_OUTPUT: "structured_output",
} as const;

export type AiModelCapability =
  (typeof AiModelCapability)[keyof typeof AiModelCapability];

/** Job priority for async queue scheduling. */
export const AiJobPriority = {
  LOW: "low",
  NORMAL: "normal",
  HIGH: "high",
  CRITICAL: "critical",
} as const;

export type AiJobPriority =
  (typeof AiJobPriority)[keyof typeof AiJobPriority];

/** Confidence level bands for AI outputs. */
export const ConfidenceBand = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
  VERY_HIGH: "very_high",
} as const;

export type ConfidenceBand =
  (typeof ConfidenceBand)[keyof typeof ConfidenceBand];

/** Quality score bands for processed artifacts. */
export const QualityBand = {
  POOR: "poor",
  FAIR: "fair",
  GOOD: "good",
  EXCELLENT: "excellent",
} as const;

export type QualityBand =
  (typeof QualityBand)[keyof typeof QualityBand];
