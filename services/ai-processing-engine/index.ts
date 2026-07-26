/**
 * AI Processing Engine — service barrel.
 */

export { aiProcessingEngine, createAiProcessingEngine } from "./engine.service";
export {
  aiProcessingPipelineService,
  createAiProcessingPipelineService,
  AI_PROCESSING_PIPELINE_ORDER,
  type AiProcessingPipelineDependencies,
} from "./pipeline.service";
export {
  aiProcessingWorkerProcessor,
  createAiProcessingWorkerProcessor,
} from "./worker.processor";

export { languageDetectionService, createLanguageDetectionService } from "./language-detection.service";
export { contentSegmentationService, createContentSegmentationService } from "./content-segmentation.service";
export { topicDetectionService, createTopicDetectionService } from "./topic-detection.service";
export { aiKnowledgeGraphService, createAiKnowledgeGraphService } from "./knowledge-graph.service";
export { keywordExtractionService, createKeywordExtractionService } from "./keyword-extraction.service";
export { difficultyAnalysisService, createDifficultyAnalysisService } from "./difficulty-analysis.service";
export { aiSummaryService, createAiSummaryService } from "./summary-generation.service";
export { aiFlashcardService, createAiFlashcardService } from "./flashcard-generation.service";
export { aiQuestionService, createAiQuestionService } from "./question-generation.service";
export { aiMockExamService, createAiMockExamService } from "./mock-exam-generation.service";
export { aiStudyPlanService, createAiStudyPlanService } from "./study-plan-generation.service";
export { aiTranslationService, createAiTranslationService } from "./translation.service";
export { aiPublishingService, createAiPublishingService } from "./publishing.service";
export { qualityScoringService, createQualityScoringService } from "./quality-scoring.service";
export { retryPolicyService, createRetryPolicyService } from "./retry-policy.service";

export {
  uploadLearningResourceAdapter,
  createUploadLearningResourceAdapter,
} from "./adapters/upload-learning-resource.adapter";

export { inMemoryAiProcessingStore } from "./store/in-memory-ai-processing.store";
export {
  inMemoryAiProcessingJobQueue,
  createProcessResourceJob,
} from "./queue/in-memory-ai-processing.queue";

export {
  aiProviderRegistry,
  createAiProviderRegistry,
} from "./providers/provider.registry";
export { stubAiProvider, createStubAiProvider } from "./providers/stub.provider";
export { openAiProvider, createOpenAiProvider } from "./providers/openai.provider";
export { anthropicProvider, createAnthropicProvider } from "./providers/anthropic.provider";
export { geminiProvider, createGeminiProvider } from "./providers/gemini.provider";
export { azureOpenAiProvider, createAzureOpenAiProvider } from "./providers/azure-openai.provider";
export { localProvider, createLocalProvider } from "./providers/local.provider";

export {
  AI_PROCESSING_PIPELINE_VERSION,
  generateProcessingId,
  computePartitionKey,
} from "./utils/ai-processing.utils";
