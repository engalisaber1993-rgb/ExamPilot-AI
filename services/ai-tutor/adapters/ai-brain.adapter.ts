/**
 * Enterprise AI Tutor Platform — AI Brain adapter.
 * Consumes AI Brain without modifying it.
 */

import type { IAiBrainTutorAdapter } from "@/types/ai-tutor";
import type {
  BrainContext,
  CertificationContent,
  ProgressSnapshot,
  StudentProfile,
} from "@/types/ai-brain";
import type { QuestionAttemptRecord } from "@/types/question-engine";
import type { TutorContext } from "@/types/ai-tutor";
import { aiBrainService, contentEngine } from "@/services/ai-brain";
import { success } from "../utils/tutor.utils";

export function createAiBrainTutorAdapter(): IAiBrainTutorAdapter {
  return {
    buildBrainContext(context: TutorContext): BrainContext {
      return {
        profile: context.studentProfile,
        progress: buildProgressSnapshot(context),
        content: resolveCertificationContent(context.certificationId),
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

    analyze(context: BrainContext) {
      return aiBrainService.analyze(context);
    },

    async assessReadiness(userId, certificationId) {
      const brainContext: BrainContext = {
        profile: buildDefaultProfile(userId, certificationId),
        progress: buildEmptyProgress(userId, certificationId),
        content: resolveCertificationContent(certificationId),
        memory: {
          userId,
          certificationId,
          studiedTopics: [],
          mistakes: [],
          weakConcepts: [],
          learningHistory: [],
          lastUpdatedAt: new Date().toISOString(),
        },
      };

      const readiness = aiBrainService.assessReadiness(brainContext);
      return success(readiness);
    },

    async getStudentProfile(userId) {
      return success(buildDefaultProfile(userId, "unknown"));
    },

    extractWeakTopics(attempts: QuestionAttemptRecord[]) {
      return extractTopicsByThreshold(attempts, 70, "below");
    },

    extractStrongTopics(attempts: QuestionAttemptRecord[]) {
      return extractTopicsByThreshold(attempts, 85, "above");
    },
  };
}

function resolveCertificationContent(certificationId: string): CertificationContent {
  return (
    contentEngine.getCertification(certificationId) ?? {
      certificationId,
      name: certificationId,
      shortName: certificationId,
      educationLevel: "professional",
      domains: [],
      topics: [],
      modules: [],
    }
  );
}

function buildDefaultProfile(userId: string, certificationId: string): StudentProfile {
  return {
    id: userId,
    name: "Learner",
    email: "",
    preferredLanguage: "en",
    learningStyle: "visual",
    educationLevel: "professional",
    targetCertificationId: certificationId,
    targetCertificationName: certificationId,
    targetExamDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
    dailyAvailableMinutes: 60,
    currentLevel: "intermediate",
    timezone: "UTC",
    memberSince: new Date().toISOString(),
    weeklyGoalHours: 10,
  };
}

function buildEmptyProgress(_userId: string, certificationId: string): ProgressSnapshot {
  return {
    certificationId,
    capturedAt: new Date().toISOString(),
    totalStudyMinutes: 0,
    totalQuestionsAnswered: 0,
    overallAccuracy: 0,
    overallMastery: 0,
    studyStreak: 0,
    mockExamsCompleted: 0,
    topics: [],
    domains: [],
    recentSessions: [],
    recentAttempts: [],
  };
}

function buildProgressSnapshot(context: TutorContext): ProgressSnapshot {
  const attempts = context.recentAttempts;
  const correctCount = attempts.filter((a) => a.correct).length;
  const totalTime = attempts.reduce((sum, a) => sum + (a.timeSpentSeconds ?? 0), 0);

  return {
    certificationId: context.certificationId,
    capturedAt: new Date().toISOString(),
    totalStudyMinutes: Math.round(totalTime / 60),
    totalQuestionsAnswered: attempts.length,
    overallAccuracy:
      attempts.length > 0 ? Math.round((correctCount / attempts.length) * 100) : 0,
    overallMastery:
      attempts.length > 0 ? Math.round((correctCount / attempts.length) * 100) : 0,
    studyStreak: 0,
    mockExamsCompleted: 0,
    topics: [],
    domains: [],
    recentSessions: [],
    recentAttempts: attempts.map((a) => ({
      id: a.id,
      topicId: a.topicId ?? "",
      domainId: a.domainId ?? "",
      certificationId: a.certificationId ?? context.certificationId,
      correct: a.correct,
      answeredAt: a.answeredAt,
      timeSpentSeconds: a.timeSpentSeconds,
      difficulty: mapAttemptDifficulty(a.difficulty),
    })),
  };
}

function mapAttemptDifficulty(
  difficulty?: string
): "easy" | "medium" | "hard" | undefined {
  if (!difficulty) return undefined;
  if (difficulty.includes("easy")) return "easy";
  if (difficulty.includes("hard") || difficulty.includes("expert")) return "hard";
  return "medium";
}

function extractTopicsByThreshold(
  attempts: QuestionAttemptRecord[],
  threshold: number,
  direction: "above" | "below"
): string[] {
  const byTopic = new Map<string, { correct: number; total: number }>();

  for (const attempt of attempts) {
    if (!attempt.topicId) continue;
    const entry = byTopic.get(attempt.topicId) ?? { correct: 0, total: 0 };
    entry.total++;
    if (attempt.correct) entry.correct++;
    byTopic.set(attempt.topicId, entry);
  }

  return [...byTopic.entries()]
    .filter(([, stats]) => {
      if (stats.total < 2) return false;
      const accuracy = (stats.correct / stats.total) * 100;
      return direction === "below" ? accuracy < threshold : accuracy >= threshold;
    })
    .map(([topicId]) => topicId);
}

export const aiBrainTutorAdapter = createAiBrainTutorAdapter();
