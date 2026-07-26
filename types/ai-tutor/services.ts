/**
 * Enterprise AI Tutor Platform — service interface contracts.
 */

import type { EntityId } from "@/types/certification-management";
import type { EnterpriseQuestion } from "@/types/question-engine";
import type {
  KnowledgeGraphNavigationRequest,
  TutorBatchEnrichmentRequest,
  TutorContext,
  TutorEnrichmentRequest,
  TutorRecommendationRequest,
  TutorSessionContextPatch,
  TutorSessionInput,
} from "./context";
import type { AiTutorAdapterDependencies } from "./integration";
import type {
  KnowledgeGraphNavigationResult,
  ReadinessImpact,
  TutorBatchEnrichmentResult,
  TutorChoiceAnalysis,
  TutorQuestionEnrichment,
  TutorRecommendation,
  TutorSession,
  TutorSessionSummary,
  WeakAreaSignal,
} from "./models";
import type { AiTutorServiceResult } from "./result";
import type { IAiTutorStore } from "./store";
import type { TutorExplanationDepth, TutorInteractionMode } from "./enums";
import { TutorExplanationDepth as Depth, TutorInteractionMode as Mode } from "./enums";

/** Explanation engine — builds why-correct and why-wrong analyses. */
export interface IExplanationEngine {
  buildChoiceAnalyses(
    question: EnterpriseQuestion,
    submittedAnswer?: string,
    depth?: TutorExplanationDepth
  ): TutorChoiceAnalysis[];
  buildWhyCorrect(
    question: EnterpriseQuestion,
    depth?: TutorExplanationDepth
  ): string;
}

/** Localization engine — multi-language translation orchestration. */
export interface ILocalizationEngine {
  translateQuestion(question: EnterpriseQuestion, targetLanguage: string): string;
  resolveDisplayLanguage(
    originalLanguage: string,
    userLanguage: string,
    supportedLanguages?: string[]
  ): string;
}

/** Enrichment engine — assembles the full TutorQuestionEnrichment payload. */
export interface IEnrichmentEngine {
  enrich(
    question: EnterpriseQuestion,
    context: TutorContext,
    options?: {
      submittedAnswer?: string;
      includeRelatedContent?: boolean;
    }
  ): Promise<AiTutorServiceResult<TutorQuestionEnrichment>>;
}

/** Recommendation engine — personalized study recommendations. */
export interface IRecommendationEngine {
  generate(
    request: TutorRecommendationRequest
  ): Promise<AiTutorServiceResult<TutorRecommendation[]>>;
}

/** Knowledge graph navigation engine. */
export interface IKnowledgeGraphNavigationEngine {
  navigate(
    request: KnowledgeGraphNavigationRequest
  ): Promise<AiTutorServiceResult<KnowledgeGraphNavigationResult>>;
}

/** Weak area detection engine. */
export interface IWeakAreaEngine {
  detect(
    context: TutorContext,
    topicId?: EntityId,
    domainId?: EntityId
  ): WeakAreaSignal[];
}

/** Readiness impact engine. */
export interface IReadinessImpactEngine {
  calculate(
    context: TutorContext,
    question: EnterpriseQuestion,
    isCorrect?: boolean
  ): ReadinessImpact;
}

/** Review scheduler engine. */
export interface IReviewSchedulerEngine {
  calculateReviewDate(
    context: TutorContext,
    topicId: string,
    accuracy: number
  ): string;
  estimateStudyTime(
    question: EnterpriseQuestion,
    depth: TutorExplanationDepth
  ): number;
}

/** Main tutor orchestrator — coordinates all engines and adapters. */
export interface ITutorOrchestrator {
  enrichQuestion(
    request: TutorEnrichmentRequest
  ): Promise<AiTutorServiceResult<TutorQuestionEnrichment>>;
  enrichBatch(
    request: TutorBatchEnrichmentRequest
  ): Promise<AiTutorServiceResult<TutorBatchEnrichmentResult>>;
  buildContext(
    userId: EntityId,
    certificationId: EntityId,
    options?: {
      userLanguage?: string;
      explanationDepth?: TutorExplanationDepth;
      interactionMode?: TutorInteractionMode;
    }
  ): Promise<AiTutorServiceResult<TutorContext>>;
  generateRecommendations(
    request: TutorRecommendationRequest
  ): Promise<AiTutorServiceResult<TutorRecommendation[]>>;
  navigateKnowledgeGraph(
    request: KnowledgeGraphNavigationRequest
  ): Promise<AiTutorServiceResult<KnowledgeGraphNavigationResult>>;
}

/** Top-level AI Tutor service facade. */
export interface IAiTutorService {
  orchestrator: ITutorOrchestrator;
  explanation: IExplanationEngine;
  localization: ILocalizationEngine;
  enrichment: IEnrichmentEngine;
  recommendation: IRecommendationEngine;
  knowledgeGraph: IKnowledgeGraphNavigationEngine;
  weakArea: IWeakAreaEngine;
  readinessImpact: IReadinessImpactEngine;
  reviewScheduler: IReviewSchedulerEngine;

  enrichQuestion(
    request: TutorEnrichmentRequest
  ): Promise<AiTutorServiceResult<TutorQuestionEnrichment>>;
  enrichBatch(
    request: TutorBatchEnrichmentRequest
  ): Promise<AiTutorServiceResult<TutorBatchEnrichmentResult>>;
  startSession(input: TutorSessionInput): Promise<AiTutorServiceResult<TutorSession>>;
  updateSession(
    sessionId: EntityId,
    patch: TutorSessionContextPatch
  ): Promise<AiTutorServiceResult<TutorSession>>;
  completeSession(sessionId: EntityId): Promise<AiTutorServiceResult<TutorSessionSummary>>;
  getSession(sessionId: EntityId): Promise<AiTutorServiceResult<TutorSession>>;
  getRecommendations(
    request: TutorRecommendationRequest
  ): Promise<AiTutorServiceResult<TutorRecommendation[]>>;
  navigateKnowledgeGraph(
    request: KnowledgeGraphNavigationRequest
  ): Promise<AiTutorServiceResult<KnowledgeGraphNavigationResult>>;
}

/** AI Tutor module configuration. */
export type AiTutorConfig = {
  defaultLanguage: string;
  defaultExplanationDepth: TutorExplanationDepth;
  defaultInteractionMode: TutorInteractionMode;
  maxRelatedQuestions: number;
  maxRelatedFlashcards: number;
  maxRelatedResources: number;
  sessionTimeoutMinutes: number;
  weakAreaThreshold: number;
};

/** Dependency injection container for AI Tutor. */
export type AiTutorDependencies = {
  store?: IAiTutorStore;
  adapters?: AiTutorAdapterDependencies;
  config?: Partial<AiTutorConfig>;
};

export const DEFAULT_AI_TUTOR_CONFIG: AiTutorConfig = {
  defaultLanguage: "en",
  defaultExplanationDepth: Depth.STANDARD,
  defaultInteractionMode: Mode.QUESTION_REVIEW,
  maxRelatedQuestions: 5,
  maxRelatedFlashcards: 5,
  maxRelatedResources: 5,
  sessionTimeoutMinutes: 60,
  weakAreaThreshold: 70,
};
