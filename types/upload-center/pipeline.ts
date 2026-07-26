/**
 * Universal Upload Center — pipeline input/output and stage result types.
 */

import type {
  ProcessingStatus,
  UploadPipelineStage,
} from "./enums";
import type { ResourceMetadata, UploadMetadata } from "./metadata";
import type { UploadLearningResource } from "./learning-resource";
import type { UploadInitResult } from "./upload";

/** Error from a pipeline stage. */
export type UploadPipelineError = {
  code: string;
  message: string;
  stage: UploadPipelineStage;
  recoverable: boolean;
  details?: Record<string, unknown>;
};

/** Result of a single pipeline stage. */
export type UploadStageResult<T = unknown> = {
  stage: UploadPipelineStage;
  success: boolean;
  data?: T;
  errors: UploadPipelineError[];
  warnings: string[];
  durationMs: number;
  /** Whether this stage was skipped (e.g. OCR for text files). */
  skipped?: boolean;
  skipReason?: string;
};

/** Context passed through the pipeline. */
export type UploadPipelineContext = {
  uploadId: string;
  metadata: UploadMetadata;
  /** Accumulated stage results. */
  stageResults: UploadStageResult[];
  /** Storage key of uploaded file. */
  storageKey: string;
  /** Raw or parsed content reference. */
  contentRef?: string;
  /** Learning resource being built. */
  learningResource?: UploadLearningResource;
};

/** Options for pipeline execution. */
export type UploadPipelineOptions = {
  /** Stages to skip (e.g. OCR for text, AI for dry run). */
  skipStages?: UploadPipelineStage[];
  /** Dry run — validate only, no persistence. */
  dryRun?: boolean;
  /** Run asynchronously via worker queue. */
  async?: boolean;
  /** Job priority for queue. */
  priority?: string;
  /** Target locales for translation stage. */
  targetLocales?: string[];
};

/** Final pipeline result. */
export type UploadPipelineResult = {
  uploadId: string;
  status: ProcessingStatus;
  metadata: ResourceMetadata;
  learningResource?: UploadLearningResource;
  stages: UploadStageResult[];
  publishedResourceId?: string;
  completedAt: string;
  /** Total pipeline duration in milliseconds. */
  totalDurationMs: number;
};

/** Parsed document output from parser stage. */
export type ParsedUploadDocument = {
  uploadId: string;
  title: string;
  sections: ParsedUploadSection[];
  rawText: string;
  pageCount?: number;
  parsedAt: string;
};

export type ParsedUploadSection = {
  id: string;
  title: string;
  content: string;
  level: number;
  children: ParsedUploadSection[];
};

/** Metadata extraction output from metadata extraction stage. */
export type MetadataExtractionRef = {
  extracted: import("./metadata").ExtractedMetadata;
  extractedAt: string;
};

/** Knowledge graph output reference. */
export type KnowledgeGraphRef = {
  graphId: string;
  nodeCount: number;
  relationCount: number;
  createdAt: string;
};

/** Question extraction output reference. */
export type QuestionExtractionRef = {
  questionIds: string[];
  count: number;
  extractedAt: string;
};

/** Summary generation output reference. */
export type SummaryRef = {
  summaryIds: string[];
  count: number;
  generatedAt: string;
};

/** Flashcard generation output reference. */
export type FlashcardRef = {
  flashcardIds: string[];
  count: number;
  generatedAt: string;
};

/** Mock exam generation output reference. */
export type MockExamRef = {
  mockExamIds: string[];
  count: number;
  generatedAt: string;
};

/** Study plan generation output reference. */
export type StudyPlanRef = {
  studyPlanIds: string[];
  count: number;
  generatedAt: string;
};

/** Translation output reference. */
export type TranslationRef = {
  locale: string;
  resourceId: string;
  translatedAt: string;
};

/** Publishing output reference. */
export type PublishingRef = {
  publishedResourceId: string;
  slug: string;
  publishedAt: string;
};
