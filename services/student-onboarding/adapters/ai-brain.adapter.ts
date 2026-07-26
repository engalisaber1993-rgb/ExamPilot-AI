/**
 * Student Onboarding — AI Brain adapter.
 * Consumes existing AI Brain engines without modification.
 */

import type {
  IAiBrainOnboardingAdapter,
  InitialAssessmentProfile,
  OnboardingContext,
  OnboardingProfile,
} from "@/types/student-onboarding";
import {
  EXPERIENCE_TO_PROFICIENCY,
  KNOWLEDGE_RATING_SCORE,
} from "@/types/student-onboarding";
import type {
  BrainContext,
  BrainOutput,
  LearningStyle,
  StudentProfile,
  StudyCapacity,
} from "@/types/ai-brain";
import { aiBrainService, studentProfileEngine } from "@/services/ai-brain";
import { createStudentProfileSeed } from "../factory/onboarding.factory";
import { clamp, daysBetween, nowIso } from "../utils/onboarding.utils";

const EXPERIENCE_TO_STYLE: Record<string, LearningStyle> = {
  none: "reading",
  beginner: "visual",
  intermediate: "mixed",
  advanced: "reading",
  expert: "kinesthetic",
};

export function createAiBrainOnboardingAdapter(): IAiBrainOnboardingAdapter {
  return {
    buildStudentProfile(profile) {
      const certName = profile.certification.certificationId;
      const seed = createStudentProfileSeed(profile, certName);
      return studentProfileEngine.createProfile(seed);
    },

    buildBrainContext(context) {
      const certName = context.profile.certification.certificationId;
      const studentProfile = this.buildStudentProfile(context.profile);
      const knowledgeScore =
        KNOWLEDGE_RATING_SCORE[context.profile.certification.currentKnowledge];

      return {
        profile: studentProfile,
        progress: {
          certificationId: context.profile.certification.certificationId,
          capturedAt: nowIso(),
          totalStudyMinutes: 0,
          totalQuestionsAnswered: 0,
          overallAccuracy: knowledgeScore / 100,
          overallMastery: knowledgeScore,
          studyStreak: 0,
          mockExamsCompleted: 0,
          topics: [],
          domains: [],
          recentSessions: [],
          recentAttempts: [],
        },
        content: {
          certificationId: context.profile.certification.certificationId,
          name: certName,
          shortName: certName,
          educationLevel: "professional",
          domains: [],
          topics: [],
          modules: [],
        },
        memory: {
          userId: context.profile.userId,
          certificationId: context.profile.certification.certificationId,
          studiedTopics: [],
          mistakes: [],
          weakConcepts: [],
          learningHistory: [],
          lastUpdatedAt: nowIso(),
        },
      };
    },

    runInitialAssessment(context) {
      const brainContext = this.buildBrainContext(context);
      const brainOutput = this.analyze(brainContext);
      return mapBrainOutputToAssessment(context.profile, brainOutput);
    },

    analyze(context: BrainContext): BrainOutput {
      return aiBrainService.analyze(context);
    },

    calculateStudyCapacity(profile: StudentProfile): StudyCapacity {
      return studentProfileEngine.calculateStudyCapacity(profile);
    },
  };
}

function mapBrainOutputToAssessment(
  profile: OnboardingProfile,
  output: BrainOutput
): InitialAssessmentProfile {
  const knowledgeScore =
    KNOWLEDGE_RATING_SCORE[profile.certification.currentKnowledge];
  const experienceProficiency =
    EXPERIENCE_TO_PROFICIENCY[profile.certification.experienceLevel];
  const blendedScore = clamp(
    Math.round(knowledgeScore * 0.6 + output.readiness.readinessScore * 0.4),
    0,
    100
  );

  const daysUntilExam = daysBetween(nowIso(), profile.certification.examDate);
  const studyDurationDays = Math.max(
    7,
    Math.min(daysUntilExam, Math.ceil((100 - blendedScore) / 2))
  );

  const weakAreas = output.progressAnalysis.weakDomains.map((d) => ({
    id: d.domainId,
    name: d.domainName,
    score: d.mastery,
    domainId: d.domainId,
  }));

  if (weakAreas.length === 0 && blendedScore < 70) {
    weakAreas.push({
      id: "general-foundation",
      name: "Foundation Topics",
      score: blendedScore,
      domainId: "general-foundation",
    });
  }

  const strongAreas = output.progressAnalysis.strongDomains.map((d) => ({
    id: d.domainId,
    name: d.domainName,
    score: d.mastery,
    domainId: d.domainId,
  }));

  if (strongAreas.length === 0 && blendedScore >= 50) {
    strongAreas.push({
      id: "prior-knowledge",
      name: "Existing Knowledge Base",
      score: knowledgeScore,
      domainId: "prior-knowledge",
    });
  }

  const learningStyle =
    EXPERIENCE_TO_STYLE[profile.certification.experienceLevel] ?? "mixed";

  const recommendedDifficulty =
    blendedScore < 40
      ? "foundational"
      : blendedScore < 70
        ? "intermediate"
        : "advanced";

  return {
    knowledgeLevel: experienceProficiency,
    knowledgeLevelScore: blendedScore,
    weakAreas,
    strongAreas,
    learningStyle,
    estimatedReadiness: output.readiness.readinessScore,
    studyDurationDays,
    recommendedDifficulty,
    generatedAt: nowIso(),
    rationale: output.recommendations.summary || "Initial assessment based on self-reported knowledge and AI readiness analysis.",
  };
}

export const aiBrainOnboardingAdapter = createAiBrainOnboardingAdapter();
