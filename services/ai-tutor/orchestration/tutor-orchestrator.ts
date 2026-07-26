/**
 * Enterprise AI Tutor Platform — Tutor orchestrator.
 * Coordinates engines and adapters for question enrichment workflows.
 */

import type {
  AiTutorAdapterDependencies,
  AiTutorConfig,
  IEnrichmentEngine,
  IKnowledgeGraphNavigationEngine,
  IQuestionEngineTutorAdapter,
  IRecommendationEngine,
  ITutorOrchestrator,
  TutorContext,
} from "@/types/ai-tutor";
import { DEFAULT_AI_TUTOR_CONFIG } from "@/types/ai-tutor";
import { aiBrainTutorAdapter } from "../adapters/ai-brain.adapter";
import { learningWorkflowTutorAdapter } from "../adapters/learning-workflow.adapter";
import { questionEngineTutorAdapter } from "../adapters/question-engine.adapter";
import { createServiceError, success } from "../utils/tutor.utils";

export type TutorOrchestratorDependencies = {
  adapters?: AiTutorAdapterDependencies;
  enrichment: IEnrichmentEngine;
  recommendation: IRecommendationEngine;
  knowledgeGraph: IKnowledgeGraphNavigationEngine;
  questionAdapter?: IQuestionEngineTutorAdapter;
  config?: AiTutorConfig;
};

export function createTutorOrchestrator(
  deps: TutorOrchestratorDependencies
): ITutorOrchestrator {
  const aiBrain = deps.adapters?.aiBrain ?? aiBrainTutorAdapter;
  const questionAdapter = deps.questionAdapter ?? deps.adapters?.questionEngine ?? questionEngineTutorAdapter;
  const learningWorkflow = deps.adapters?.learningWorkflow ?? learningWorkflowTutorAdapter;
  const config = deps.config ?? DEFAULT_AI_TUTOR_CONFIG;

  return {
    async enrichQuestion(request) {
      const questionResult = await questionAdapter.getQuestion(request.questionId);
      if (!questionResult.success) return questionResult;

      return deps.enrichment.enrich(questionResult.data, request.context, {
        submittedAnswer: request.submittedAnswer,
        includeRelatedContent: request.includeRelatedContent,
      });
    },

    async enrichBatch(request) {
      const items = [];
      const failedQuestionIds: string[] = [];

      for (const questionId of request.questionIds) {
        const result = await this.enrichQuestion({
          questionId,
          context: request.context,
          includeRelatedContent: request.includeRelatedContent,
          includeKnowledgeGraph: request.includeKnowledgeGraph,
        });

        if (result.success) {
          items.push(result.data);
        } else {
          failedQuestionIds.push(questionId);
        }
      }

      return success({
        items,
        totalCount: items.length,
        failedQuestionIds,
      });
    },

    async buildContext(userId, certificationId, options = {}) {
      const userLanguage = options.userLanguage ?? config.defaultLanguage;
      const explanationDepth =
        options.explanationDepth ?? config.defaultExplanationDepth;
      const interactionMode =
        options.interactionMode ?? config.defaultInteractionMode;

      const profileResult = await aiBrain.getStudentProfile(userId);
      if (!profileResult.success) return profileResult;

      const attemptsResult = await questionAdapter.getRecentAttempts(
        userId,
        certificationId
      );
      const recentAttempts = attemptsResult.success ? attemptsResult.data : [];

      const workflowResult = await learningWorkflow.buildWorkflowContext(
        userId,
        certificationId
      );
      const workflowContext = workflowResult.success ? workflowResult.data : undefined;

      const readinessResult = await aiBrain.assessReadiness(userId, certificationId);
      const readinessScore = readinessResult.success
        ? readinessResult.data.readinessScore
        : workflowContext?.currentReadiness ?? 0;

      const context: TutorContext = {
        userId,
        certificationId,
        userLanguage,
        explanationDepth,
        interactionMode,
        studentProfile: {
          ...profileResult.data,
          targetCertificationId: certificationId,
          preferredLanguage: userLanguage,
        },
        workflowContext,
        recentAttempts,
        weakTopicIds: aiBrain.extractWeakTopics(recentAttempts),
        strongTopicIds: aiBrain.extractStrongTopics(recentAttempts),
        readinessScore,
        examDate: workflowContext?.examDate,
        targetScore: workflowContext?.targetScore,
      };

      return success(context);
    },

    async generateRecommendations(request) {
      return deps.recommendation.generate(request);
    },

    async navigateKnowledgeGraph(request) {
      return deps.knowledgeGraph.navigate(request);
    },
  };
}
