/**
 * Progress Analyzer — tracks performance and detects weak/strong/forgotten areas.
 */

import type {
  BrainConfig,
  DomainAnalysis,
  DomainProgress,
  ProgressAnalysis,
  ProgressSnapshot,
  TopicProgress,
} from "@/types/ai-brain";
import {
  calculateConsistencyScore,
  calculateStudyVelocity,
  identifyForgottenTopics,
  identifyStrongDomains,
  identifyWeakDomains,
} from "../models/scoring.model";
import { calculateTrend, priorityFromMastery } from "../utils/math.utils";

export const progressAnalyzerEngine = {
  analyze(
    snapshot: ProgressSnapshot,
    config: BrainConfig,
    weeklyGoalHours = 12,
    weeklyCompletedHours = 0
  ): ProgressAnalysis {
    const weakDomains = identifyWeakDomains(
      snapshot.domains,
      config.weakDomainThreshold
    ).map((d) => toDomainAnalysis(d, snapshot.topics));

    const strongDomains = identifyStrongDomains(
      snapshot.domains,
      config.strongDomainThreshold
    ).map((d) => toDomainAnalysis(d, snapshot.topics));

    const forgottenTopics = identifyForgottenTopics(
      snapshot.topics,
      config.forgottenDaysThreshold,
      config.masteryThreshold
    );

    const studyVelocity = calculateStudyVelocity(
      snapshot.totalStudyMinutes,
      snapshot.studyStreak
    );

    const consistencyScore = calculateConsistencyScore(
      snapshot.studyStreak,
      weeklyGoalHours,
      weeklyCompletedHours
    );

    return {
      snapshot,
      weakDomains,
      strongDomains,
      forgottenTopics,
      overallAccuracy: snapshot.overallAccuracy,
      studyVelocity,
      consistencyScore,
      analyzedAt: new Date().toISOString(),
    };
  },

  buildTopicProgress(
    topicId: string,
    topicName: string,
    domainId: string,
    domainName: string,
    mastery: number,
    questionsAnswered: number,
    totalQuestions: number,
    lastStudiedAt: string | null
  ): TopicProgress {
    const now = new Date();
    const daysSinceLastStudy = lastStudiedAt
      ? Math.floor(
          (now.getTime() - new Date(lastStudiedAt).getTime()) /
            (1000 * 60 * 60 * 24)
        )
      : 999;

    return {
      topicId,
      topicName,
      domainId,
      domainName,
      mastery,
      questionsAnswered,
      totalQuestions,
      accuracy: mastery,
      lastStudiedAt,
      daysSinceLastStudy,
    };
  },

  aggregateDomainProgress(
    topics: TopicProgress[],
    domainId: string,
    domainName: string
  ): DomainProgress {
    const domainTopics = topics.filter((t) => t.domainId === domainId);
    const totalAnswered = domainTopics.reduce(
      (sum, t) => sum + t.questionsAnswered,
      0
    );
    const avgMastery =
      domainTopics.length > 0
        ? domainTopics.reduce((sum, t) => sum + t.mastery, 0) /
          domainTopics.length
        : 0;
    const avgAccuracy =
      totalAnswered > 0
        ? domainTopics.reduce(
            (sum, t) => sum + t.accuracy * t.questionsAnswered,
            0
          ) / totalAnswered
        : 0;

    return {
      domainId,
      domainName,
      mastery: Math.round(avgMastery),
      topicCount: domainTopics.length,
      topicsMastered: domainTopics.filter((t) => t.mastery >= 70).length,
      accuracy: Math.round(avgAccuracy),
      totalQuestionsAnswered: totalAnswered,
    };
  },
} as const;

function toDomainAnalysis(
  domain: DomainProgress,
  topics: TopicProgress[]
): DomainAnalysis {
  const domainTopics = topics.filter((t) => t.domainId === domain.domainId);
  const avgDaysSinceStudy =
    domainTopics.length > 0
      ? domainTopics.reduce((sum, t) => sum + t.daysSinceLastStudy, 0) /
        domainTopics.length
      : 0;

  const trend =
    avgDaysSinceStudy > 14
      ? "declining"
      : avgDaysSinceStudy < 7
        ? "improving"
        : calculateTrend(domain.mastery, domain.mastery);

  return {
    domainId: domain.domainId,
    domainName: domain.domainName,
    mastery: domain.mastery,
    accuracy: domain.accuracy,
    trend,
    priority: priorityFromMastery(domain.mastery),
  };
}
