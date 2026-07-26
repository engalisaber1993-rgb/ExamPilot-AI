/**
 * AI Processing Engine — service interface contracts.
 * Implementations are injected; no LLM logic in interfaces.
 */

import type { AiProcessingInput } from "./input";
import type {
  DifficultyAnalysisRef,
  AiFlashcardRef,
  AiKnowledgeGraphRef,
  AiMockExamRef,
  AiProcessingContext,
  AiProcessingOptions,
  AiProcessingResult,
  AiPublishingRef,
  AiQuestionRef,
  AiStageResult,
  AiStudyPlanRef,
  AiSummaryRef,
  AiTranslationRef,
  ContentSegmentationRef,
  KeywordExtractionRef,
  LanguageDetectionRef,
  TopicDetectionRef,
} from "./pipeline";
import type { ProcessingHistoryEntry, ProcessingHistoryQuery, ProcessingHistoryResult, ProcessingVersionRecord } from "./history";
import type { AiProcessingServiceResult } from "./result";
import type { ProcessingScoreSummary } from "./scoring";
import type { AiJobListQuery, AiJobListResult, AiQueueStats, AiWorkerJob, AiWorkerJobRecord } from "./worker";
import type { UploadLearningResource } from "@/types/upload-center";

/** Language detection service. */
export interface ILanguageDetectionService {
  detect(
    context: AiProcessingContext
  ): Promise<AiProcessingServiceResult<AiStageResult<LanguageDetectionRef>>>;
}

/** Content segmentation service. */
export interface IContentSegmentationService {
  segment(
    context: AiProcessingContext
  ): Promise<AiProcessingServiceResult<AiStageResult<ContentSegmentationRef>>>;
}

/** Topic detection service. */
export interface ITopicDetectionService {
  detectTopics(
    context: AiProcessingContext
  ): Promise<AiProcessingServiceResult<AiStageResult<TopicDetectionRef>>>;
}

/** Knowledge graph generation service. */
export interface IAiKnowledgeGraphService {
  generate(
    context: AiProcessingContext
  ): Promise<AiProcessingServiceResult<AiStageResult<AiKnowledgeGraphRef>>>;
}

/** Keyword extraction service. */
export interface IKeywordExtractionService {
  extract(
    context: AiProcessingContext
  ): Promise<AiProcessingServiceResult<AiStageResult<KeywordExtractionRef>>>;
}

/** Difficulty analysis service. */
export interface IDifficultyAnalysisService {
  analyze(
    context: AiProcessingContext
  ): Promise<AiProcessingServiceResult<AiStageResult<DifficultyAnalysisRef>>>;
}

/** Summary generation service. */
export interface IAiSummaryService {
  generate(
    context: AiProcessingContext
  ): Promise<AiProcessingServiceResult<AiStageResult<AiSummaryRef>>>;
}

/** Flashcard generation service. */
export interface IAiFlashcardService {
  generate(
    context: AiProcessingContext
  ): Promise<AiProcessingServiceResult<AiStageResult<AiFlashcardRef>>>;
}

/** Question generation service. */
export interface IAiQuestionService {
  generate(
    context: AiProcessingContext
  ): Promise<AiProcessingServiceResult<AiStageResult<AiQuestionRef>>>;
}

/** Mock exam generation service. */
export interface IAiMockExamService {
  generate(
    context: AiProcessingContext
  ): Promise<AiProcessingServiceResult<AiStageResult<AiMockExamRef>>>;
}

/** Study plan generation service. */
export interface IAiStudyPlanService {
  generate(
    context: AiProcessingContext
  ): Promise<AiProcessingServiceResult<AiStageResult<AiStudyPlanRef>>>;
}

/** Translation service. */
export interface IAiTranslationService {
  translate(
    context: AiProcessingContext,
    targetLocales: string[]
  ): Promise<AiProcessingServiceResult<AiStageResult<AiTranslationRef[]>>>;
}

/** Publishing service. */
export interface IAiPublishingService {
  publish(
    context: AiProcessingContext,
    resource: UploadLearningResource
  ): Promise<AiProcessingServiceResult<AiStageResult<AiPublishingRef>>>;
}

/** Quality scoring service. */
export interface IQualityScoringService {
  scoreStage(stage: AiStageResult): ProcessingScoreSummary["stageScores"][number];
  aggregate(stages: AiStageResult[]): ProcessingScoreSummary;
}

/** Retry policy service. */
export interface IRetryPolicyService {
  shouldRetry(stage: AiStageResult, attempt: number, maxAttempts: number): boolean;
  getBackoffMs(attempt: number): number;
}

/** AI processing store — history and versioning persistence. */
export interface IAiProcessingStore {
  saveHistory(entry: ProcessingHistoryEntry): Promise<AiProcessingServiceResult<void>>;
  findHistoryById(id: string): Promise<AiProcessingServiceResult<ProcessingHistoryEntry | null>>;
  listHistory(query: ProcessingHistoryQuery): Promise<AiProcessingServiceResult<ProcessingHistoryResult>>;
  saveVersion(record: ProcessingVersionRecord): Promise<AiProcessingServiceResult<void>>;
  findLatestVersion(resourceId: string): Promise<AiProcessingServiceResult<ProcessingVersionRecord | null>>;
  findVersion(resourceId: string, version: number): Promise<AiProcessingServiceResult<ProcessingVersionRecord | null>>;
}

/** Job queue interface for async AI processing. */
export interface IAiProcessingJobQueue {
  enqueue(job: AiWorkerJob): Promise<AiProcessingServiceResult<AiWorkerJobRecord>>;
  claim(workerId: string, partitionKey?: string): Promise<AiProcessingServiceResult<AiWorkerJobRecord | null>>;
  complete(jobId: string, result?: unknown): Promise<AiProcessingServiceResult<void>>;
  fail(jobId: string, error: string): Promise<AiProcessingServiceResult<void>>;
  retry(jobId: string): Promise<AiProcessingServiceResult<AiWorkerJobRecord>>;
  getStats(): Promise<AiProcessingServiceResult<AiQueueStats>>;
  list?(query: AiJobListQuery): Promise<AiProcessingServiceResult<AiJobListResult>>;
}

/** Pipeline orchestrator — runs full AI processing pipeline. */
export interface IAiProcessingPipelineService {
  process(
    input: AiProcessingInput,
    options?: AiProcessingOptions
  ): Promise<AiProcessingServiceResult<AiProcessingResult>>;
  enqueue(
    input: AiProcessingInput,
    options?: AiProcessingOptions
  ): Promise<AiProcessingServiceResult<AiWorkerJob>>;
}

/** Background worker processor interface. */
export interface IAiProcessingWorkerProcessor {
  readonly workerId: string;
  start(): Promise<void>;
  stop(): Promise<void>;
  processJob(job: AiWorkerJob): Promise<AiProcessingServiceResult<AiProcessingResult>>;
}

/** High-level AI Processing Engine facade. */
export interface IAiProcessingEngine {
  process(
    input: AiProcessingInput,
    options?: AiProcessingOptions
  ): Promise<AiProcessingServiceResult<AiProcessingResult>>;
  enqueue(
    input: AiProcessingInput,
    options?: AiProcessingOptions
  ): Promise<AiProcessingServiceResult<{ processingId: string; jobId: string }>>;
  getHistory(resourceId: string): Promise<AiProcessingServiceResult<ProcessingHistoryEntry[]>>;
  getLatestVersion(resourceId: string): Promise<AiProcessingServiceResult<ProcessingVersionRecord | null>>;
}

/** Learning resource adapter — converts external formats to AiProcessingInput. */
export interface ILearningResourceAdapter {
  fromUploadLearningResource(
    resource: UploadLearningResource,
    parsedDocument?: import("@/types/upload-center").ParsedUploadDocument
  ): AiProcessingInput;
}
