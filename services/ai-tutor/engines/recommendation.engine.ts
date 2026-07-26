/**
 * Enterprise AI Tutor Platform — Recommendation engine.
 * Personalized study recommendations from learner context.
 */

import type {
  AiTutorConfig,
  IRecommendationEngine,
  TutorRecommendation,
  TutorRecommendationRequest,
} from "@/types/ai-tutor";
import { createTutorRecommendation } from "../factory/tutor.factory";
import { success } from "../utils/tutor.utils";

export function createRecommendationEngine(
  config: Pick<AiTutorConfig, "maxRelatedQuestions" | "maxRelatedResources"> = {
    maxRelatedQuestions: 5,
    maxRelatedResources: 5,
  }
): IRecommendationEngine {
  return {
    async generate(request) {
      const { context, questionId, topicId, limit = 6 } = request;
      const recommendations: TutorRecommendation[] = [];
      let priority = 1;

      for (const weakTopicId of context.weakTopicIds.slice(0, 3)) {
        if (topicId && weakTopicId !== topicId) continue;
        recommendations.push(
          createTutorRecommendation({
            category: "practice",
            title: `Practice weak topic`,
            description: `Focus practice on topic ${weakTopicId} to improve accuracy.`,
            targetId: weakTopicId,
            targetType: "topic",
            priority: priority++,
            estimatedMinutes: 15,
            rationale: "Identified as a weak area from recent attempt analysis.",
          })
        );
      }

      if (questionId) {
        recommendations.push(
          createTutorRecommendation({
            category: "review",
            title: "Review this question",
            description: "Revisit this question using spaced repetition.",
            targetId: questionId,
            targetType: "question",
            priority: priority++,
            estimatedMinutes: 5,
            rationale: "Active question review reinforces memory retention.",
          })
        );
      }

      for (const strongTopicId of context.strongTopicIds.slice(0, 2)) {
        recommendations.push(
          createTutorRecommendation({
            category: "concept",
            title: `Extend mastery`,
            description: `Explore advanced concepts in ${strongTopicId}.`,
            targetId: strongTopicId,
            targetType: "topic",
            priority: priority++,
            estimatedMinutes: 10,
            rationale: "Strong performance area — extend to related concepts.",
          })
        );
      }

      if (context.readinessScore < 70) {
        recommendations.push(
          createTutorRecommendation({
            category: "resource",
            title: "Certification study plan",
            description: "Follow structured review to improve exam readiness.",
            targetId: context.certificationId,
            targetType: "domain",
            priority: priority++,
            estimatedMinutes: 30,
            rationale: `Current readiness score is ${context.readinessScore}%. Structured review recommended.`,
          })
        );
      }

      return success(recommendations.slice(0, Math.min(limit, config.maxRelatedQuestions)));
    },
  };
}

export const recommendationEngine = createRecommendationEngine();
