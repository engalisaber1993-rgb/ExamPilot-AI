/**
 * Scoring model — pure functions for readiness, pass probability, and domain analysis.
 * Certification-agnostic; works for any exam or course.
 */

import type {
  BrainConfig,
  ConfidenceLevel,
  DomainProgress,
  ReadinessAssessment,
  ReadinessFactor,
  ReadinessInput,
  RiskLevel,
  TopicProgress,
} from "@/types/ai-brain";
import { daysUntil } from "../utils/date.utils";
import {
  clamp,
  normalizeScore,
  sigmoidProbability,
  weightedAverage,
} from "../utils/math.utils";

export function calculateDomainMastery(domains: DomainProgress[]): number {
  if (domains.length === 0) return 0;
  return normalizeScore(
    weightedAverage(
      domains.map((d) => ({ value: d.mastery, weight: d.totalQuestionsAnswered || 1 }))
    )
  );
}

export function calculateOverallAccuracy(topics: TopicProgress[]): number {
  if (topics.length === 0) return 0;
  return normalizeScore(
    weightedAverage(
      topics.map((t) => ({
        value: t.accuracy,
        weight: t.questionsAnswered || 1,
      }))
    )
  );
}

export function identifyWeakDomains(
  domains: DomainProgress[],
  threshold: number
): DomainProgress[] {
  return domains
    .filter((d) => d.mastery < threshold)
    .sort((a, b) => a.mastery - b.mastery);
}

export function identifyStrongDomains(
  domains: DomainProgress[],
  threshold: number
): DomainProgress[] {
  return domains
    .filter((d) => d.mastery >= threshold)
    .sort((a, b) => b.mastery - a.mastery);
}

export function identifyForgottenTopics(
  topics: TopicProgress[],
  forgottenDaysThreshold: number,
  masteryThreshold: number
): TopicProgress[] {
  return topics
    .filter(
      (t) =>
        t.daysSinceLastStudy >= forgottenDaysThreshold &&
        t.mastery < masteryThreshold &&
        t.questionsAnswered > 0
    )
    .sort((a, b) => b.daysSinceLastStudy - a.daysSinceLastStudy);
}

export function calculateStudyVelocity(
  totalStudyMinutes: number,
  studyStreak: number
): number {
  if (studyStreak === 0) return 0;
  return Math.round(totalStudyMinutes / studyStreak);
}

export function calculateConsistencyScore(
  studyStreak: number,
  weeklyGoalHours: number,
  weeklyCompletedHours: number
): number {
  const streakScore = clamp(studyStreak * 3, 0, 40);
  const goalRatio =
    weeklyGoalHours > 0 ? weeklyCompletedHours / weeklyGoalHours : 0;
  const goalScore = clamp(goalRatio * 60, 0, 60);
  return normalizeScore(streakScore + goalScore);
}

export function calculateReadinessScore(input: ReadinessInput): number {
  const masteryWeight = 0.45;
  const accuracyWeight = 0.2;
  const mockWeight = 0.15;
  const consistencyWeight = 0.1;
  const domainCoverageWeight = 0.1;

  const domainCoverage =
    input.totalDomains > 0
      ? (input.domainsAboveThreshold / input.totalDomains) * 100
      : 0;

  const mockScore = clamp(input.mockExamsCompleted * 8, 0, 100);
  const consistencyScore = clamp(input.studyStreak * 4, 0, 100);

  const raw =
    input.overallMastery * masteryWeight +
    input.overallAccuracy * accuracyWeight +
    mockScore * mockWeight +
    consistencyScore * consistencyWeight +
    domainCoverage * domainCoverageWeight;

  return normalizeScore(raw);
}

export function calculatePassProbability(
  readinessScore: number,
  daysUntilExam: number,
  weakDomainCount: number,
  trend: number
): number {
  const baseProb = sigmoidProbability(readinessScore) * 100;
  const timeFactor =
    daysUntilExam > 60 ? 5 : daysUntilExam > 30 ? 0 : daysUntilExam > 14 ? -5 : -10;
  const weakPenalty = weakDomainCount * -3;
  const trendBonus = trend * 0.5;

  return normalizeScore(baseProb + timeFactor + weakPenalty + trendBonus, 5, 95);
}

export function deriveConfidenceLevel(
  totalQuestionsAnswered: number,
  mockExamsCompleted: number,
  studyStreak: number
): ConfidenceLevel {
  const dataPoints =
    (totalQuestionsAnswered > 100 ? 2 : totalQuestionsAnswered > 30 ? 1 : 0) +
    (mockExamsCompleted >= 3 ? 2 : mockExamsCompleted >= 1 ? 1 : 0) +
    (studyStreak >= 14 ? 2 : studyStreak >= 7 ? 1 : 0);

  if (dataPoints >= 5) return "very_high";
  if (dataPoints >= 3) return "high";
  if (dataPoints >= 1) return "moderate";
  return "low";
}

export function deriveRiskLevel(
  readinessScore: number,
  daysUntilExam: number,
  weakDomainCount: number,
  forgottenTopicCount: number,
  config: BrainConfig
): RiskLevel {
  let riskScore = 0;

  if (readinessScore < config.passReadinessTarget - 20) riskScore += 3;
  else if (readinessScore < config.passReadinessTarget) riskScore += 1;

  if (daysUntilExam < 14) riskScore += 3;
  else if (daysUntilExam < 30) riskScore += 2;
  else if (daysUntilExam < 60) riskScore += 1;

  riskScore += Math.min(weakDomainCount, 3);
  riskScore += forgottenTopicCount > 3 ? 2 : forgottenTopicCount > 0 ? 1 : 0;

  if (riskScore >= 7) return "critical";
  if (riskScore >= 5) return "high";
  if (riskScore >= 3) return "moderate";
  return "low";
}

export function buildReadinessFactors(input: ReadinessInput): ReadinessFactor[] {
  const domainCoverage =
    input.totalDomains > 0
      ? (input.domainsAboveThreshold / input.totalDomains) * 100
      : 0;

  return [
    {
      name: "Domain Mastery",
      weight: 0.45,
      score: input.overallMastery,
      contribution: input.overallMastery * 0.45,
      description: "Average mastery across all content domains",
    },
    {
      name: "Answer Accuracy",
      weight: 0.2,
      score: input.overallAccuracy,
      contribution: input.overallAccuracy * 0.2,
      description: "Weighted accuracy from practice questions",
    },
    {
      name: "Mock Exam Performance",
      weight: 0.15,
      score: clamp(input.mockExamsCompleted * 8, 0, 100),
      contribution: clamp(input.mockExamsCompleted * 8, 0, 100) * 0.15,
      description: "Experience from completed mock exams",
    },
    {
      name: "Study Consistency",
      weight: 0.1,
      score: clamp(input.studyStreak * 4, 0, 100),
      contribution: clamp(input.studyStreak * 4, 0, 100) * 0.1,
      description: "Daily study streak and habit formation",
    },
    {
      name: "Domain Coverage",
      weight: 0.1,
      score: domainCoverage,
      contribution: domainCoverage * 0.1,
      description: "Percentage of domains above mastery threshold",
    },
  ];
}

export function buildReadinessAssessment(
  input: ReadinessInput,
  config: BrainConfig
): ReadinessAssessment {
  const daysLeft = daysUntil(input.examDate);
  const readinessScore = calculateReadinessScore(input);
  const passProbability = calculatePassProbability(
    readinessScore,
    daysLeft,
    input.weakDomainCount,
    input.readinessTrend
  );
  const confidenceLevel = deriveConfidenceLevel(
    input.overallMastery * 10,
    input.mockExamsCompleted,
    input.studyStreak
  );
  const riskLevel = deriveRiskLevel(
    readinessScore,
    daysLeft,
    input.weakDomainCount,
    input.forgottenTopicCount,
    config
  );
  const factors = buildReadinessFactors(input);

  const summary = buildReadinessSummary(
    readinessScore,
    passProbability,
    riskLevel,
    daysLeft
  );

  const recommendations = buildReadinessRecommendations(
    readinessScore,
    riskLevel,
    input.weakDomainCount,
    input.forgottenTopicCount,
    config
  );

  return {
    certificationId: input.certificationId,
    assessedAt: new Date().toISOString(),
    examDate: input.examDate,
    daysUntilExam: daysLeft,
    readinessScore,
    readinessTrend: input.readinessTrend,
    passProbability,
    confidenceLevel,
    riskLevel,
    factors,
    summary,
    recommendations,
  };
}

function buildReadinessSummary(
  score: number,
  passProb: number,
  risk: RiskLevel,
  daysLeft: number
): string {
  const riskLabel = {
    low: "on track",
    moderate: "needs focused effort",
    high: "requires urgent attention",
    critical: "at significant risk",
  }[risk];

  return `Readiness score is ${score}% with ${passProb}% estimated pass probability. You are ${riskLabel} with ${daysLeft} days until your exam.`;
}

function buildReadinessRecommendations(
  score: number,
  risk: RiskLevel,
  weakCount: number,
  forgottenCount: number,
  config: BrainConfig
): string[] {
  const recs: string[] = [];

  if (score < config.passReadinessTarget) {
    recs.push(
      `Increase daily study time to close the ${config.passReadinessTarget - score}-point readiness gap.`
    );
  }

  if (weakCount > 0) {
    recs.push(`Prioritize ${weakCount} weak domain${weakCount > 1 ? "s" : ""} in your daily plan.`);
  }

  if (forgottenCount > 0) {
    recs.push(`Schedule review sessions for ${forgottenCount} forgotten topic${forgottenCount > 1 ? "s" : ""}.`);
  }

  if (risk === "critical" || risk === "high") {
    recs.push("Consider taking a diagnostic mock exam to identify critical gaps.");
  }

  if (recs.length === 0) {
    recs.push("Maintain current study pace and schedule a mock exam to validate readiness.");
  }

  return recs;
}
