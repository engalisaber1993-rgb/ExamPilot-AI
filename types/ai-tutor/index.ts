/**
 * Enterprise AI Tutor Platform — type barrel export.
 */

export {
  TutorSessionStatus,
  TutorExplanationDepth,
  TutorInteractionMode,
  WeakAreaSeverity,
  ReadinessImpactLevel,
  KnowledgeGraphDirection,
  TutorEventType,
  TutorErrorCode,
} from "./enums";

export type {
  TutorSessionStatus as TutorSessionStatusValue,
  TutorExplanationDepth as TutorExplanationDepthValue,
  TutorInteractionMode as TutorInteractionModeValue,
  WeakAreaSeverity as WeakAreaSeverityValue,
  ReadinessImpactLevel as ReadinessImpactLevelValue,
  KnowledgeGraphDirection as KnowledgeGraphDirectionValue,
  TutorEventType as TutorEventTypeValue,
  TutorErrorCode as TutorErrorCodeValue,
} from "./enums";

export type { AiTutorServiceResult, AiTutorServiceError } from "./result";

export type {
  TutorChoiceAnalysis,
  TutorCertificationReference,
  TutorBlueprintReference,
  TutorRelatedQuestion,
  TutorRelatedFlashcard,
  TutorRelatedResource,
  WeakAreaSignal,
  ReadinessImpact,
  TutorRecommendation,
  KnowledgeGraphNavigationNode,
  KnowledgeGraphNavigationResult,
  TutorQuestionEnrichment,
  TutorBatchEnrichmentResult,
  TutorSession,
  TutorSessionSummary,
} from "./models";

export type {
  TutorContext,
  TutorEnrichmentRequest,
  TutorBatchEnrichmentRequest,
  TutorSessionInput,
  TutorSessionContextPatch,
  TutorRecommendationRequest,
  KnowledgeGraphNavigationRequest,
} from "./context";

export type {
  IAiBrainTutorAdapter,
  IQuestionEngineTutorAdapter,
  IContentEngineTutorAdapter,
  ILearningWorkflowTutorAdapter,
  ICertificationTutorAdapter,
  AiTutorAdapterDependencies,
} from "./integration";

export type {
  IExplanationEngine,
  ILocalizationEngine,
  IEnrichmentEngine,
  IRecommendationEngine,
  IKnowledgeGraphNavigationEngine,
  IWeakAreaEngine,
  IReadinessImpactEngine,
  IReviewSchedulerEngine,
  ITutorOrchestrator,
  IAiTutorService,
  AiTutorConfig,
  AiTutorDependencies,
} from "./services";

export { DEFAULT_AI_TUTOR_CONFIG } from "./services";

export type {
  TutorEventBase,
  TutorSessionStartedEvent,
  TutorSessionCompletedEvent,
  TutorQuestionEnrichedEvent,
  TutorWeakAreaDetectedEvent,
  TutorRecommendationGeneratedEvent,
  TutorReviewScheduledEvent,
  TutorEvent,
  TutorEventPayloadMap,
  TutorEventHandler,
} from "./events";

export type { IAiTutorStore } from "./store";
