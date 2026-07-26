/**
 * Enterprise Learning Workflow Engine — AI Brain adapter.
 */

import type {
  BrainContext,
  BrainOutput,
  DailyRecommendations,
  ProgressAnalysis,
  ReadinessAssessment,
} from "@/types/ai-brain";
import type { IAiBrainWorkflowAdapter, WorkflowContext } from "@/types/learning-workflow";

export function createAiBrainWorkflowAdapter(): IAiBrainWorkflowAdapter {
  return {
    buildContextFromBrain(brainContext, brainOutput) {
      const weakAreas = brainOutput.progressAnalysis.forgottenTopics.map((t) => ({
        topicId: t.topicId,
        domainId: t.domainId,
        topicName: t.topicName,
        accuracy: t.accuracy,
        attemptsCount: t.questionsAnswered,
        lastStudiedAt: t.lastStudiedAt ?? undefined,
        masteryLevel: t.mastery,
      }));

      const strongAreas = brainOutput.progressAnalysis.strongDomains.map((d) => ({
        topicId: d.domainId,
        domainId: d.domainId,
        topicName: d.domainName,
        accuracy: d.accuracy,
        attemptsCount: 0,
        masteryLevel: d.mastery,
      }));

      const allRecommendations = [
        ...brainOutput.recommendations.studyToday,
        ...brainOutput.recommendations.toReview,
        ...brainOutput.recommendations.toPractice,
      ];

      return {
        userId: brainContext.profile.id,
        certificationId: brainContext.profile.targetCertificationId,
        studentProfile: brainContext.profile,
        examDate: brainContext.profile.targetExamDate,
        targetScore: 80,
        currentReadiness: brainOutput.readiness.readinessScore,
        weakAreas,
        strongAreas,
        studyTimePerDayMinutes: brainContext.profile.dailyAvailableMinutes,
        aiRecommendations: {
          topicIds: allRecommendations
            .map((r) => r.topicId)
            .filter((id): id is string => Boolean(id)),
          resourceIds: [],
          rationale: brainOutput.recommendations.summary,
          capturedAt: brainOutput.generatedAt,
        },
      };
    },

    toBrainContext(context) {
      return {
        profile: context.studentProfile,
        progress: {
          certificationId: context.certificationId,
          capturedAt: new Date().toISOString(),
          totalStudyMinutes: 0,
          totalQuestionsAnswered: context.questionHistory.totalAttempts,
          overallAccuracy: context.questionHistory.accuracy,
          overallMastery: context.currentReadiness,
          studyStreak: 0,
          mockExamsCompleted: context.mockExamResults.length,
          topics: [],
          domains: [],
          recentSessions: [],
          recentAttempts: [],
        },
        content: {
          certificationId: context.certificationId,
          name: context.certificationMetadata.name,
          shortName: context.certificationMetadata.shortName,
          educationLevel: "professional",
          domains: [],
          topics: [],
          modules: [],
        },
        memory: {
          userId: context.userId,
          certificationId: context.certificationId,
          studiedTopics: [],
          mistakes: [],
          weakConcepts: [],
          learningHistory: [],
          lastUpdatedAt: new Date().toISOString(),
        },
      };
    },

    extractRecommendations(recommendations) {
      const all = [
        ...recommendations.studyToday,
        ...recommendations.toReview,
        ...recommendations.toPractice,
      ];
      return {
        topicIds: all.map((r) => r.topicId).filter((id): id is string => Boolean(id)),
        resourceIds: [],
        rationale: recommendations.summary,
        capturedAt: recommendations.generatedAt,
      };
    },

    extractReadiness(assessment) {
      return assessment.readinessScore;
    },

    extractProgressAnalysis(analysis) {
      return {
        weakAreas: [
          ...analysis.weakDomains.map((d) => d.domainId),
          ...analysis.forgottenTopics.map((t) => t.topicId),
        ],
        strongAreas: analysis.strongDomains.map((d) => d.domainId),
      };
    },
  };
}

export const aiBrainWorkflowAdapter = createAiBrainWorkflowAdapter();
