/**
 * AI Processing Engine — pipeline orchestrator.
 * Runs the full AI processing pipeline with injectable stage services.
 */

import type {
  AiProcessingContext,
  AiProcessingInput,
  AiProcessingOptions,
  AiProcessingResult,
  AiProcessingServiceResult,
  AiProcessingStage,
  AiStageResult,
  IAiFlashcardService,
  IAiKnowledgeGraphService,
  IAiMockExamService,
  IAiProcessingJobQueue,
  IAiProcessingPipelineService,
  IAiProcessingStore,
  IAiPublishingService,
  IAiQuestionService,
  IAiStudyPlanService,
  IAiSummaryService,
  IAiTranslationService,
  IContentSegmentationService,
  IDifficultyAnalysisService,
  IKeywordExtractionService,
  ILanguageDetectionService,
  IQualityScoringService,
  IRetryPolicyService,
  ITopicDetectionService,
  ProcessingHistoryEntry,
  ProcessingVersionRecord,
  IAiProviderRegistry,
  AiWorkerJob,
} from "@/types/ai-processing-engine";
import {
  AiProcessingErrorCode,
  AiProcessingStage as AiProcessingStageEnum,
  AiProcessingStatus,
  AI_PROCESSING_PIPELINE_ORDER,
} from "@/types/ai-processing-engine";
import type { UploadLearningResource } from "@/types/upload-center";
import { aiFlashcardService } from "./flashcard-generation.service";
import { aiKnowledgeGraphService } from "./knowledge-graph.service";
import { aiMockExamService } from "./mock-exam-generation.service";
import { aiPublishingService } from "./publishing.service";
import { aiQuestionService } from "./question-generation.service";
import { aiStudyPlanService } from "./study-plan-generation.service";
import { aiSummaryService } from "./summary-generation.service";
import { aiTranslationService } from "./translation.service";
import { contentSegmentationService } from "./content-segmentation.service";
import { difficultyAnalysisService } from "./difficulty-analysis.service";
import { keywordExtractionService } from "./keyword-extraction.service";
import { languageDetectionService } from "./language-detection.service";
import { topicDetectionService } from "./topic-detection.service";
import {
  createProcessResourceJob,
} from "./queue/in-memory-ai-processing.queue";
import {
  prismaAiProcessingJobQueue,
  prismaAiProcessingStore,
} from "@/lib/repositories/default-stores";
import { qualityScoringService } from "./quality-scoring.service";
import { retryPolicyService } from "./retry-policy.service";
import { aiProviderRegistry } from "./providers/provider.registry";
import {
  AI_PROCESSING_PIPELINE_VERSION,
  createServiceError,
  generateProcessingId,
  nowIso,
} from "./utils/ai-processing.utils";

export type AiProcessingPipelineDependencies = {
  store?: IAiProcessingStore;
  jobQueue?: IAiProcessingJobQueue;
  providers?: IAiProviderRegistry;
  languageDetection?: ILanguageDetectionService;
  contentSegmentation?: IContentSegmentationService;
  topicDetection?: ITopicDetectionService;
  knowledgeGraph?: IAiKnowledgeGraphService;
  keywordExtraction?: IKeywordExtractionService;
  difficultyAnalysis?: IDifficultyAnalysisService;
  summary?: IAiSummaryService;
  flashcard?: IAiFlashcardService;
  question?: IAiQuestionService;
  mockExam?: IAiMockExamService;
  studyPlan?: IAiStudyPlanService;
  translation?: IAiTranslationService;
  publishing?: IAiPublishingService;
  qualityScoring?: IQualityScoringService;
  retryPolicy?: IRetryPolicyService;
};

function shouldSkipStage(
  stage: AiProcessingStage,
  options?: AiProcessingOptions
): boolean {
  return options?.skipStages?.includes(stage) ?? false;
}

function buildContext(
  input: AiProcessingInput,
  processingId: string,
  options?: AiProcessingOptions
): AiProcessingContext {
  const provider = options?.providerId
    ? aiProviderRegistry.get(options.providerId as never)
    : aiProviderRegistry.getDefault();

  return {
    processingId,
    input,
    stageResults: [],
    pipelineVersion: AI_PROCESSING_PIPELINE_VERSION,
    providerId: provider?.providerId,
    modelId: options?.modelId ?? provider?.config.defaultModel,
  };
}

function cloneResource(input: AiProcessingInput): UploadLearningResource {
  return {
    ...input.learningResource,
    questionIds: [...input.learningResource.questionIds],
    summaryIds: [...input.learningResource.summaryIds],
    flashcardIds: [...input.learningResource.flashcardIds],
    mockExamIds: [...input.learningResource.mockExamIds],
    studyPlanIds: [...input.learningResource.studyPlanIds],
    translationIds: { ...input.learningResource.translationIds },
    derivedArtifacts: [...input.learningResource.derivedArtifacts],
  };
}

async function runStageWithRetry<T>(
  stage: AiProcessingStage,
  execute: () => Promise<AiProcessingServiceResult<AiStageResult<T>>>,
  retryPolicy: IRetryPolicyService,
  maxAttempts: number
): Promise<AiProcessingServiceResult<AiStageResult<T>>> {
  let attempt = 0;
  let lastResult: AiProcessingServiceResult<AiStageResult<T>> | undefined;

  while (attempt < maxAttempts) {
    attempt++;
    const result = await execute();
    lastResult = result;

    if (!result.success) return result;

    if (result.data.success || result.data.skipped) {
      return result;
    }

    if (!retryPolicy.shouldRetry(result.data, attempt, maxAttempts)) {
      return result;
    }

    const backoff = retryPolicy.getBackoffMs(attempt);
    await new Promise((resolve) => setTimeout(resolve, backoff));
  }

  return (
    lastResult ?? {
      success: false,
      error: createServiceError(
        AiProcessingErrorCode.RETRY_EXHAUSTED,
        `Stage ${stage} failed after ${maxAttempts} attempts`
      ),
    }
  );
}

export function createAiProcessingPipelineService(
  deps: AiProcessingPipelineDependencies = {}
): IAiProcessingPipelineService {
  const store = deps.store ?? prismaAiProcessingStore;
  const jobQueue = deps.jobQueue ?? prismaAiProcessingJobQueue;
  const languageDetection = deps.languageDetection ?? languageDetectionService;
  const contentSegmentation = deps.contentSegmentation ?? contentSegmentationService;
  const topicDetection = deps.topicDetection ?? topicDetectionService;
  const knowledgeGraph = deps.knowledgeGraph ?? aiKnowledgeGraphService;
  const keywordExtraction = deps.keywordExtraction ?? keywordExtractionService;
  const difficultyAnalysis = deps.difficultyAnalysis ?? difficultyAnalysisService;
  const summary = deps.summary ?? aiSummaryService;
  const flashcard = deps.flashcard ?? aiFlashcardService;
  const question = deps.question ?? aiQuestionService;
  const mockExam = deps.mockExam ?? aiMockExamService;
  const studyPlan = deps.studyPlan ?? aiStudyPlanService;
  const translation = deps.translation ?? aiTranslationService;
  const publishing = deps.publishing ?? aiPublishingService;
  const qualityScoring = deps.qualityScoring ?? qualityScoringService;
  const retryPolicy = deps.retryPolicy ?? retryPolicyService;

  return {
    async enqueue(
      input: AiProcessingInput,
      options?: AiProcessingOptions
    ): Promise<AiProcessingServiceResult<AiWorkerJob>> {
      const processingId = generateProcessingId();
      const job = createProcessResourceJob(input, processingId, options);
      const enqueueResult = await jobQueue.enqueue(job);
      if (!enqueueResult.success) return enqueueResult as AiProcessingServiceResult<AiWorkerJob>;
      return { success: true, data: job };
    },

    async process(
      input: AiProcessingInput,
      options?: AiProcessingOptions
    ): Promise<AiProcessingServiceResult<AiProcessingResult>> {
      const pipelineStart = Date.now();
      const processingId = generateProcessingId();
      const context = buildContext(input, processingId, options);
      const stages: AiStageResult[] = context.stageResults;
      const maxAttempts = options?.maxRetries ?? 3;
      const enrichedResource = cloneResource(input);
      context.enrichedResource = enrichedResource;

      const historyStart = nowIso();

      // ── Language Detection ────────────────────────────────────────────
      if (!shouldSkipStage(AiProcessingStageEnum.LANGUAGE_DETECTION, options)) {
        const result = await runStageWithRetry(
          AiProcessingStageEnum.LANGUAGE_DETECTION,
          () => languageDetection.detect(context),
          retryPolicy,
          maxAttempts
        );
        if (!result.success) return result as AiProcessingServiceResult<AiProcessingResult>;
        stages.push(result.data);
        if (result.data.data) {
          context.detectedLanguage = result.data.data.primaryLanguage;
        }
      }

      // ── Content Segmentation ──────────────────────────────────────────
      if (!shouldSkipStage(AiProcessingStageEnum.CONTENT_SEGMENTATION, options)) {
        const result = await runStageWithRetry(
          AiProcessingStageEnum.CONTENT_SEGMENTATION,
          () => contentSegmentation.segment(context),
          retryPolicy,
          maxAttempts
        );
        if (!result.success) return result as AiProcessingServiceResult<AiProcessingResult>;
        stages.push(result.data);
        if (result.data.data) {
          context.segmentedContentRef = result.data.data.segmentIds[0];
        }
      }

      // ── Topic Detection ───────────────────────────────────────────────
      if (!shouldSkipStage(AiProcessingStageEnum.TOPIC_DETECTION, options)) {
        const result = await runStageWithRetry(
          AiProcessingStageEnum.TOPIC_DETECTION,
          () => topicDetection.detectTopics(context),
          retryPolicy,
          maxAttempts
        );
        if (!result.success) return result as AiProcessingServiceResult<AiProcessingResult>;
        stages.push(result.data);
      }

      // ── Knowledge Graph ───────────────────────────────────────────────
      if (!shouldSkipStage(AiProcessingStageEnum.KNOWLEDGE_GRAPH, options)) {
        const result = await runStageWithRetry(
          AiProcessingStageEnum.KNOWLEDGE_GRAPH,
          () => knowledgeGraph.generate(context),
          retryPolicy,
          maxAttempts
        );
        if (!result.success) return result as AiProcessingServiceResult<AiProcessingResult>;
        stages.push(result.data);
        if (result.data.data) {
          enrichedResource.knowledgeGraphId = result.data.data.graphId;
        }
      }

      // ── Keyword Extraction ────────────────────────────────────────────
      if (!shouldSkipStage(AiProcessingStageEnum.KEYWORD_EXTRACTION, options)) {
        const result = await runStageWithRetry(
          AiProcessingStageEnum.KEYWORD_EXTRACTION,
          () => keywordExtraction.extract(context),
          retryPolicy,
          maxAttempts
        );
        if (!result.success) return result as AiProcessingServiceResult<AiProcessingResult>;
        stages.push(result.data);
        if (result.data.data && enrichedResource.descriptor) {
          enrichedResource.descriptor = {
            ...enrichedResource.descriptor,
            keywords: result.data.data.keywords,
          };
        }
      }

      // ── Difficulty Analysis ───────────────────────────────────────────
      if (!shouldSkipStage(AiProcessingStageEnum.DIFFICULTY_ANALYSIS, options)) {
        const result = await runStageWithRetry(
          AiProcessingStageEnum.DIFFICULTY_ANALYSIS,
          () => difficultyAnalysis.analyze(context),
          retryPolicy,
          maxAttempts
        );
        if (!result.success) return result as AiProcessingServiceResult<AiProcessingResult>;
        stages.push(result.data);
        if (result.data.data && enrichedResource.descriptor) {
          enrichedResource.descriptor = {
            ...enrichedResource.descriptor,
            difficulty: result.data.data.difficulty as never,
          };
        }
      }

      // ── Summary Generation ────────────────────────────────────────────
      if (!shouldSkipStage(AiProcessingStageEnum.SUMMARY_GENERATION, options)) {
        const result = await runStageWithRetry(
          AiProcessingStageEnum.SUMMARY_GENERATION,
          () => summary.generate(context),
          retryPolicy,
          maxAttempts
        );
        if (!result.success) return result as AiProcessingServiceResult<AiProcessingResult>;
        stages.push(result.data);
        if (result.data.data) {
          enrichedResource.summaryIds = result.data.data.summaryIds;
        }
      }

      // ── Flashcard Generation ──────────────────────────────────────────
      if (!shouldSkipStage(AiProcessingStageEnum.FLASHCARD_GENERATION, options)) {
        const result = await runStageWithRetry(
          AiProcessingStageEnum.FLASHCARD_GENERATION,
          () => flashcard.generate(context),
          retryPolicy,
          maxAttempts
        );
        if (!result.success) return result as AiProcessingServiceResult<AiProcessingResult>;
        stages.push(result.data);
        if (result.data.data) {
          enrichedResource.flashcardIds = result.data.data.flashcardIds;
        }
      }

      // ── Question Generation ───────────────────────────────────────────
      if (!shouldSkipStage(AiProcessingStageEnum.QUESTION_GENERATION, options)) {
        const result = await runStageWithRetry(
          AiProcessingStageEnum.QUESTION_GENERATION,
          () => question.generate(context),
          retryPolicy,
          maxAttempts
        );
        if (!result.success) return result as AiProcessingServiceResult<AiProcessingResult>;
        stages.push(result.data);
        if (result.data.data) {
          enrichedResource.questionIds = result.data.data.questionIds;
        }
      }

      // ── Mock Exam Generation ──────────────────────────────────────────
      if (!shouldSkipStage(AiProcessingStageEnum.MOCK_EXAM_GENERATION, options)) {
        const result = await runStageWithRetry(
          AiProcessingStageEnum.MOCK_EXAM_GENERATION,
          () => mockExam.generate(context),
          retryPolicy,
          maxAttempts
        );
        if (!result.success) return result as AiProcessingServiceResult<AiProcessingResult>;
        stages.push(result.data);
        if (result.data.data) {
          enrichedResource.mockExamIds = result.data.data.mockExamIds;
        }
      }

      // ── Study Plan Generation ─────────────────────────────────────────
      if (!shouldSkipStage(AiProcessingStageEnum.STUDY_PLAN_GENERATION, options)) {
        const result = await runStageWithRetry(
          AiProcessingStageEnum.STUDY_PLAN_GENERATION,
          () => studyPlan.generate(context),
          retryPolicy,
          maxAttempts
        );
        if (!result.success) return result as AiProcessingServiceResult<AiProcessingResult>;
        stages.push(result.data);
        if (result.data.data) {
          enrichedResource.studyPlanIds = result.data.data.studyPlanIds;
        }
      }

      // ── Translation ───────────────────────────────────────────────────
      const locales = options?.targetLocales ?? input.targetLocales ?? [];
      if (!shouldSkipStage(AiProcessingStageEnum.TRANSLATION, options)) {
        const result = await runStageWithRetry(
          AiProcessingStageEnum.TRANSLATION,
          () => translation.translate(context, locales),
          retryPolicy,
          maxAttempts
        );
        if (!result.success) return result as AiProcessingServiceResult<AiProcessingResult>;
        stages.push(result.data);
        if (result.data.data) {
          for (const ref of result.data.data) {
            enrichedResource.translationIds[ref.locale] = ref.resourceId;
          }
        }
      }

      // ── Publishing ────────────────────────────────────────────────────
      let publishedResourceId: string | undefined;
      if (!shouldSkipStage(AiProcessingStageEnum.PUBLISHING, options) && !options?.dryRun) {
        const result = await runStageWithRetry(
          AiProcessingStageEnum.PUBLISHING,
          () => publishing.publish(context, enrichedResource),
          retryPolicy,
          maxAttempts
        );
        if (!result.success) return result as AiProcessingServiceResult<AiProcessingResult>;
        stages.push(result.data);
        if (result.data.data) {
          publishedResourceId = result.data.data.publishedResourceId;
          enrichedResource.publishedResourceId = publishedResourceId;
        }
      }

      // ── Scoring & Finalize ────────────────────────────────────────────
      const scoreSummary = qualityScoring.aggregate(stages);
      const hasSkippedStages = stages.some((s) => s.skipped);
      const hasFailedStages = stages.some((s) => !s.success && !s.skipped);

      const finalStatus = hasFailedStages
        ? AiProcessingStatus.FAILED
        : hasSkippedStages
          ? AiProcessingStatus.NEEDS_REVIEW
          : AiProcessingStatus.COMPLETED;

      enrichedResource.version += 1;
      enrichedResource.updatedAt = nowIso();

      if (enrichedResource.descriptor) {
        enrichedResource.descriptor = {
          ...enrichedResource.descriptor,
          qualityScore: scoreSummary.aggregateQuality.value,
          processingStatus: finalStatus as never,
        };
      }

      const completedAt = nowIso();
      const totalDurationMs = Date.now() - pipelineStart;

      const pipelineResult: AiProcessingResult = {
        processingId,
        resourceId: input.resourceId,
        status: finalStatus,
        learningResource: enrichedResource,
        stages,
        aggregateConfidence: scoreSummary.aggregateConfidence,
        aggregateQuality: scoreSummary.aggregateQuality,
        publishedResourceId,
        completedAt,
        totalDurationMs,
        pipelineVersion: AI_PROCESSING_PIPELINE_VERSION,
        providerId: context.providerId,
        modelId: context.modelId,
      };

      if (!options?.dryRun) {
        const historyEntry: ProcessingHistoryEntry = {
          id: `hist_${processingId}`,
          processingId,
          resourceId: input.resourceId,
          uploadId: input.uploadId,
          status: finalStatus,
          stages,
          options,
          aggregateConfidence: scoreSummary.aggregateConfidence,
          aggregateQuality: scoreSummary.aggregateQuality,
          providerId: context.providerId,
          modelId: context.modelId,
          pipelineVersion: AI_PROCESSING_PIPELINE_VERSION,
          contentVersion: enrichedResource.version,
          startedAt: historyStart,
          completedAt,
          durationMs: totalDurationMs,
        };

        const versionRecord: ProcessingVersionRecord = {
          resourceId: input.resourceId,
          version: enrichedResource.version,
          processingId,
          status: finalStatus,
          createdAt: historyStart,
          updatedAt: completedAt,
          stageSnapshot: Object.fromEntries(
            stages.filter((s) => s.data).map((s) => [s.stage, s.data])
          ),
          providerId: context.providerId,
          modelId: context.modelId,
        };

        await store.saveHistory(historyEntry);
        await store.saveVersion(versionRecord);
      }

      return { success: true, data: pipelineResult };
    },
  };
}

export const aiProcessingPipelineService = createAiProcessingPipelineService();

export { AI_PROCESSING_PIPELINE_ORDER };
