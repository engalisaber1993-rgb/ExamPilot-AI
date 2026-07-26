/**
 * Enterprise AI Tutor Platform — module barrel export.
 */

export {
  aiTutorService,
  createAiTutorService,
  type AiTutorDependencies,
} from "./ai-tutor.service";

export { createTutorOrchestrator, type TutorOrchestratorDependencies } from "./orchestration/tutor-orchestrator";

export { explanationEngine, createExplanationEngine } from "./engines/explanation.engine";
export { localizationEngine, createLocalizationEngine, isRtlLanguage } from "./engines/localization.engine";
export { createEnrichmentEngine, type EnrichmentEngineDependencies } from "./engines/enrichment.engine";
export { recommendationEngine, createRecommendationEngine } from "./engines/recommendation.engine";
export {
  knowledgeGraphNavigationEngine,
  createKnowledgeGraphNavigationEngine,
} from "./engines/knowledge-graph.engine";
export { weakAreaEngine, createWeakAreaEngine } from "./engines/weak-area.engine";
export { readinessImpactEngine, createReadinessImpactEngine } from "./engines/readiness-impact.engine";
export { createReviewSchedulerEngine, defaultReviewDate } from "./engines/review-scheduler.engine";

export { aiBrainTutorAdapter, createAiBrainTutorAdapter } from "./adapters/ai-brain.adapter";
export { questionEngineTutorAdapter, createQuestionEngineTutorAdapter } from "./adapters/question-engine.adapter";
export { contentEngineTutorAdapter, createContentEngineTutorAdapter } from "./adapters/content-engine.adapter";
export { learningWorkflowTutorAdapter, createLearningWorkflowTutorAdapter } from "./adapters/learning-workflow.adapter";
export { certificationTutorAdapter, createCertificationTutorAdapter } from "./adapters/certification.adapter";

export { createTutorSession, createTutorRecommendation, createTutorSessionSummary } from "./factory/tutor.factory";
export { createInMemoryTutorStore, inMemoryTutorStore } from "./store/in-memory-tutor.store";

export {
  success,
  failure,
  createServiceError,
  nowIso,
  generateTutorId,
  generateEventId,
  addDays,
  clamp,
  resolveLocalizedText,
  formatCorrectAnswer,
  TutorErrorCode,
} from "./utils/tutor.utils";

export { DEFAULT_AI_TUTOR_CONFIG } from "@/types/ai-tutor";
