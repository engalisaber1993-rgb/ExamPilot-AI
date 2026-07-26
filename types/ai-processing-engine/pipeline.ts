/**
 * AI Processing Engine — pipeline context, options, and stage output types.
 */

import type { AiProcessingStage, AiProcessingStatus } from "./enums";
import type { AiProcessingInput } from "./input";
import type { UploadLearningResource } from "@/types/upload-center";
import type { ConfidenceScore, QualityScore } from "./scoring";

/** Error from an AI pipeline stage. */
export type AiPipelineError = {
  code: string;
  message: string;
  stage: AiProcessingStage;
  recoverable: boolean;
  details?: Record<string, unknown>;
};

/** Result of a single AI pipeline stage. */
export type AiStageResult<T = unknown> = {
  stage: AiProcessingStage;
  success: boolean;
  data?: T;
  errors: AiPipelineError[];
  warnings: string[];
  durationMs: number;
  skipped?: boolean;
  skipReason?: string;
  confidence?: ConfidenceScore;
  quality?: QualityScore;
  providerId?: string;
  modelId?: string;
  version?: number;
};

/** Context passed through the AI processing pipeline. */
export type AiProcessingContext = {
  /** Unique processing run identifier. */
  processingId: string;
  /** Input envelope. */
  input: AiProcessingInput;
  /** Accumulated stage results. */
  stageResults: AiStageResult[];
  /** Detected primary language (ISO 639-1). */
  detectedLanguage?: string;
  /** Segmented content reference. */
  segmentedContentRef?: string;
  /** Learning resource being enriched. */
  enrichedResource?: UploadLearningResource;
  /** Pipeline version for reproducibility. */
  pipelineVersion: number;
  /** Provider used for this run. */
  providerId?: string;
  /** Model used for this run. */
  modelId?: string;
};

/** Options for AI pipeline execution. */
export type AiProcessingOptions = {
  /** Stages to skip. */
  skipStages?: AiProcessingStage[];
  /** Dry run — validate only, no persistence. */
  dryRun?: boolean;
  /** Run asynchronously via worker queue. */
  async?: boolean;
  /** Job priority for queue. */
  priority?: string;
  /** Target locales for translation stage. */
  targetLocales?: string[];
  /** Preferred AI provider. */
  providerId?: string;
  /** Preferred model identifier. */
  modelId?: string;
  /** Maximum retry attempts per stage. */
  maxRetries?: number;
  /** Minimum confidence threshold (0–1). */
  minConfidence?: number;
  /** Minimum quality threshold (0–100). */
  minQuality?: number;
};

/** Final AI pipeline result. */
export type AiProcessingResult = {
  processingId: string;
  resourceId: string;
  status: AiProcessingStatus;
  learningResource: UploadLearningResource;
  stages: AiStageResult[];
  aggregateConfidence?: ConfidenceScore;
  aggregateQuality?: QualityScore;
  publishedResourceId?: string;
  completedAt: string;
  totalDurationMs: number;
  pipelineVersion: number;
  providerId?: string;
  modelId?: string;
};

/** Language detection output. */
export type LanguageDetectionRef = {
  primaryLanguage: string;
  detectedLanguages: Array<{ language: string; confidence: number }>;
  detectedAt: string;
};

/** Content segmentation output. */
export type ContentSegmentationRef = {
  segmentIds: string[];
  segmentCount: number;
  segmentedAt: string;
};

/** Topic detection output. */
export type TopicDetectionRef = {
  topicIds: string[];
  topics: Array<{ id: string; label: string; confidence: number }>;
  detectedAt: string;
};

/** Knowledge graph output reference. */
export type AiKnowledgeGraphRef = {
  graphId: string;
  nodeCount: number;
  relationCount: number;
  createdAt: string;
};

/** Keyword extraction output. */
export type KeywordExtractionRef = {
  keywords: string[];
  keywordIds: string[];
  extractedAt: string;
};

/** Difficulty analysis output. */
export type DifficultyAnalysisRef = {
  difficulty: string;
  score: number;
  factors: Array<{ factor: string; weight: number }>;
  analyzedAt: string;
};

/** Summary generation output. */
export type AiSummaryRef = {
  summaryIds: string[];
  count: number;
  generatedAt: string;
};

/** Flashcard generation output. */
export type AiFlashcardRef = {
  flashcardIds: string[];
  count: number;
  generatedAt: string;
};

/** Question generation output. */
export type AiQuestionRef = {
  questionIds: string[];
  count: number;
  generatedAt: string;
};

/** Mock exam generation output. */
export type AiMockExamRef = {
  mockExamIds: string[];
  count: number;
  generatedAt: string;
};

/** Study plan generation output. */
export type AiStudyPlanRef = {
  studyPlanIds: string[];
  count: number;
  generatedAt: string;
};

/** Translation output reference. */
export type AiTranslationRef = {
  locale: string;
  resourceId: string;
  translatedAt: string;
};

/** Publishing output reference. */
export type AiPublishingRef = {
  publishedResourceId: string;
  slug: string;
  publishedAt: string;
};
