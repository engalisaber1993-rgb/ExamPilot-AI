/**
 * Readiness Engine — calculates exam readiness, pass probability, and risk.
 */

import type {
  BrainConfig,
  ProgressAnalysis,
  ReadinessAssessment,
  ReadinessInput,
  StudentProfile,
} from "@/types/ai-brain";
import { buildReadinessAssessment } from "../models/scoring.model";

export const readinessEngine = {
  assess(
    profile: StudentProfile,
    analysis: ProgressAnalysis,
    config: BrainConfig,
    readinessTrend = 0
  ): ReadinessAssessment {
    const input = buildReadinessInput(profile, analysis, readinessTrend);
    return buildReadinessAssessment(input, config);
  },

  assessFromInput(
    input: ReadinessInput,
    config: BrainConfig
  ): ReadinessAssessment {
    return buildReadinessAssessment(input, config);
  },

  isReadyForExam(assessment: ReadinessAssessment, threshold = 85): boolean {
    return (
      assessment.readinessScore >= threshold &&
      assessment.riskLevel !== "critical" &&
      assessment.riskLevel !== "high"
    );
  },

  shouldScheduleMockExam(assessment: ReadinessAssessment): boolean {
    return (
      assessment.readinessScore >= 60 &&
      assessment.daysUntilExam > 7 &&
      assessment.riskLevel !== "critical"
    );
  },
} as const;

function buildReadinessInput(
  profile: StudentProfile,
  analysis: ProgressAnalysis,
  readinessTrend: number
): ReadinessInput {
  const { snapshot } = analysis;
  const domainsAboveThreshold = snapshot.domains.filter(
    (d) => d.mastery >= 70
  ).length;

  return {
    certificationId: profile.targetCertificationId,
    examDate: profile.targetExamDate,
    overallMastery: snapshot.overallMastery,
    overallAccuracy: snapshot.overallAccuracy,
    studyStreak: snapshot.studyStreak,
    mockExamsCompleted: snapshot.mockExamsCompleted,
    totalStudyHours: Math.round(snapshot.totalStudyMinutes / 60),
    weakDomainCount: analysis.weakDomains.length,
    forgottenTopicCount: analysis.forgottenTopics.length,
    readinessTrend,
    totalDomains: snapshot.domains.length,
    domainsAboveThreshold,
  };
}
