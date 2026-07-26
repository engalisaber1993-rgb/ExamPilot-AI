/**
 * Enterprise AI Tutor Platform — top-level orchestrator service.
 * Flagship tutoring layer composing AI Brain, Question Engine, Content Engine,
 * Learning Workflow, and Certification Management via adapters.
 */

import type {
  AiTutorConfig,
  AiTutorDependencies,
  IAiTutorService,
  TutorSessionContextPatch,
  TutorSessionInput,
} from "@/types/ai-tutor";
import {
  DEFAULT_AI_TUTOR_CONFIG,
  TutorErrorCode,
  TutorSessionStatus,
} from "@/types/ai-tutor";
import { aiBrainTutorAdapter } from "./adapters/ai-brain.adapter";
import { certificationTutorAdapter } from "./adapters/certification.adapter";
import { contentEngineTutorAdapter } from "./adapters/content-engine.adapter";
import { learningWorkflowTutorAdapter } from "./adapters/learning-workflow.adapter";
import { questionEngineTutorAdapter } from "./adapters/question-engine.adapter";
import { createEnrichmentEngine } from "./engines/enrichment.engine";
import { explanationEngine } from "./engines/explanation.engine";
import { createKnowledgeGraphNavigationEngine } from "./engines/knowledge-graph.engine";
import { localizationEngine } from "./engines/localization.engine";
import { createRecommendationEngine } from "./engines/recommendation.engine";
import { readinessImpactEngine } from "./engines/readiness-impact.engine";
import { createReviewSchedulerEngine } from "./engines/review-scheduler.engine";
import { createWeakAreaEngine } from "./engines/weak-area.engine";
import { createTutorSession, createTutorSessionSummary } from "./factory/tutor.factory";
import { createTutorOrchestrator } from "./orchestration/tutor-orchestrator";
import { prismaTutorStore } from "@/lib/repositories/default-stores";
import { createServiceError, nowIso, success } from "./utils/tutor.utils";

export type { AiTutorDependencies };

export function createAiTutorService(deps: AiTutorDependencies = {}): IAiTutorService {
  const store = deps.store ?? prismaTutorStore;
  const config: AiTutorConfig = { ...DEFAULT_AI_TUTOR_CONFIG, ...deps.config };

  const adapters = {
    aiBrain: deps.adapters?.aiBrain ?? aiBrainTutorAdapter,
    questionEngine: deps.adapters?.questionEngine ?? questionEngineTutorAdapter,
    contentEngine: deps.adapters?.contentEngine ?? contentEngineTutorAdapter,
    learningWorkflow: deps.adapters?.learningWorkflow ?? learningWorkflowTutorAdapter,
    certification: deps.adapters?.certification ?? certificationTutorAdapter,
  };

  const explanation = explanationEngine;
  const localization = localizationEngine;
  const weakArea = createWeakAreaEngine({ weakAreaThreshold: config.weakAreaThreshold });
  const readinessImpact = readinessImpactEngine;
  const reviewScheduler = createReviewSchedulerEngine(adapters.learningWorkflow);
  const recommendation = createRecommendationEngine({
    maxRelatedQuestions: config.maxRelatedQuestions,
    maxRelatedResources: config.maxRelatedResources,
  });
  const knowledgeGraph = createKnowledgeGraphNavigationEngine(adapters.contentEngine);

  const enrichment = createEnrichmentEngine({
    explanation,
    localization,
    weakArea,
    readinessImpact,
    reviewScheduler,
    questionAdapter: adapters.questionEngine,
    contentAdapter: adapters.contentEngine,
    certificationAdapter: adapters.certification,
    config,
  });

  const orchestrator = createTutorOrchestrator({
    adapters,
    enrichment,
    recommendation,
    knowledgeGraph,
    questionAdapter: adapters.questionEngine,
    config,
  });

  return {
    orchestrator,
    explanation,
    localization,
    enrichment,
    recommendation,
    knowledgeGraph,
    weakArea,
    readinessImpact,
    reviewScheduler,

    enrichQuestion: (request) => orchestrator.enrichQuestion(request),
    enrichBatch: (request) => orchestrator.enrichBatch(request),

    async startSession(input: TutorSessionInput) {
      const session = createTutorSession(input);
      return store.saveSession(session);
    },

    async updateSession(sessionId, patch: TutorSessionContextPatch) {
      const existing = await store.getSession(sessionId);
      if (!existing.success) return existing;
      if (!existing.data) {
        return {
          success: false,
          error: createServiceError(
            TutorErrorCode.SESSION_NOT_FOUND,
            "Tutor session not found",
            { sessionId }
          ),
        };
      }

      return store.updateSession(sessionId, {
        ...patch,
        lastActivityAt: nowIso(),
      });
    },

    async completeSession(sessionId) {
      const existing = await store.getSession(sessionId);
      if (!existing.success) return existing;
      if (!existing.data) {
        return {
          success: false,
          error: createServiceError(
            TutorErrorCode.SESSION_NOT_FOUND,
            "Tutor session not found",
            { sessionId }
          ),
        };
      }

      const completed = await store.updateSession(sessionId, {
        status: TutorSessionStatus.COMPLETED,
        completedAt: nowIso(),
        lastActivityAt: nowIso(),
      });

      if (!completed.success) return completed;
      return success(createTutorSessionSummary(completed.data));
    },

    async getSession(sessionId) {
      const result = await store.getSession(sessionId);
      if (!result.success) return result;
      if (!result.data) {
        return {
          success: false,
          error: createServiceError(
            TutorErrorCode.SESSION_NOT_FOUND,
            "Tutor session not found",
            { sessionId }
          ),
        };
      }
      return success(result.data);
    },

    getRecommendations: (request) => orchestrator.generateRecommendations(request),

    navigateKnowledgeGraph: (request) => orchestrator.navigateKnowledgeGraph(request),
  };
}

/** Default singleton instance. */
export const aiTutorService = createAiTutorService();
