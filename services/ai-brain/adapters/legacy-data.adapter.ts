/**
 * Legacy data adapter — bridges existing cfmService mock data to AI Brain types.
 * Keeps the AI Brain generic while allowing integration with current app data.
 */

import { cfmService } from "@/services/certifications/cfm";
import type {
  AIMemoryStore,
  BrainContext,
  CertificationContent,
  DomainProgress,
  LearningHistoryEntry,
  MistakeRecord,
  ProgressSnapshot,
  StudentProfile,
  TopicProgress,
  TopicStudyRecord,
  WeakConcept,
} from "@/types/ai-brain";
import { contentEngine } from "../engines/content.engine";
import { progressAnalyzerEngine } from "../engines/progress-analyzer.engine";
import { aiMemoryEngine } from "../engines/ai-memory.engine";

const DEFAULT_USER_ID = "user-001";
const DEFAULT_CERT_ID = "cfm";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function adaptLegacyUserProfile(): StudentProfile {
  const legacy = cfmService.getUserProfile();
  const stats = cfmService.getDashboardStats();

  return {
    id: DEFAULT_USER_ID,
    name: legacy.name,
    email: legacy.email,
    preferredLanguage: "en",
    learningStyle: "mixed",
    educationLevel: "certification",
    targetCertificationId: DEFAULT_CERT_ID,
    targetCertificationName: legacy.certification,
    targetExamDate: legacy.examDate,
    dailyAvailableMinutes: 90,
    currentLevel: "intermediate",
    timezone: "UTC",
    memberSince: legacy.memberSince,
    weeklyGoalHours: stats.weeklyGoalHours,
    avatarInitials: legacy.avatarInitials,
  };
}

export function adaptLegacyContent(): CertificationContent {
  const domains = cfmService.getDomains();
  const topics = cfmService.getTopics();

  return contentEngine.buildFromTopics(
    DEFAULT_CERT_ID,
    "Certified Financial Manager",
    "CFM",
    "certification",
    domains,
    topics.map((t) => ({
      id: t.id,
      name: t.name,
      domain: t.domain,
      mastery: t.mastery,
    }))
  );
}

export function adaptLegacyProgressSnapshot(
  certificationId = DEFAULT_CERT_ID
): ProgressSnapshot {
  const stats = cfmService.getDashboardStats();
  const topics = cfmService.getTopics();
  const domains = cfmService.getDomains();

  const topicProgress: TopicProgress[] = topics.map((t) => {
    const daysSinceStudy = estimateDaysSinceStudy(t.mastery, t.questionsAnswered);
    const lastStudied = new Date();
    lastStudied.setDate(lastStudied.getDate() - daysSinceStudy);

    return progressAnalyzerEngine.buildTopicProgress(
      t.id,
      t.name,
      slugify(t.domain),
      t.domain,
      t.mastery,
      t.questionsAnswered,
      t.totalQuestions,
      t.questionsAnswered > 0 ? lastStudied.toISOString() : null
    );
  });

  const domainProgress: DomainProgress[] = domains.map((domainName) =>
    progressAnalyzerEngine.aggregateDomainProgress(
      topicProgress,
      slugify(domainName),
      domainName
    )
  );

  const totalAnswered = topics.reduce((sum, t) => sum + t.questionsAnswered, 0);
  const weightedMastery =
    totalAnswered > 0
      ? topics.reduce((sum, t) => sum + t.mastery * t.questionsAnswered, 0) /
        totalAnswered
      : 0;

  return {
    certificationId,
    capturedAt: new Date().toISOString(),
    totalStudyMinutes: Math.round(stats.totalStudyHours * 60),
    totalQuestionsAnswered: stats.questionsAnswered,
    overallAccuracy: Math.round(weightedMastery),
    overallMastery: Math.round(weightedMastery),
    studyStreak: stats.studyStreak,
    mockExamsCompleted: stats.mockExamsCompleted,
    topics: topicProgress,
    domains: domainProgress,
    recentSessions: [],
    recentAttempts: [],
  };
}

export function adaptLegacyMemory(
  userId = DEFAULT_USER_ID,
  certificationId = DEFAULT_CERT_ID
): AIMemoryStore {
  const mistakes = cfmService.getMistakes();
  const topics = cfmService.getTopics();
  const activity = cfmService.getRecentActivity();

  const studiedTopics: TopicStudyRecord[] = topics
    .filter((t) => t.questionsAnswered > 0)
    .map((t) => {
      const daysAgo = estimateDaysSinceStudy(t.mastery, t.questionsAnswered);
      const lastStudied = new Date();
      lastStudied.setDate(lastStudied.getDate() - daysAgo);
      const firstStudied = new Date(lastStudied);
      firstStudied.setDate(firstStudied.getDate() - 30);

      return {
        topicId: t.id,
        topicName: t.name,
        domainId: slugify(t.domain),
        firstStudiedAt: firstStudied.toISOString(),
        lastStudiedAt: lastStudied.toISOString(),
        totalSessions: Math.ceil(t.questionsAnswered / 20),
        totalMinutes: Math.ceil(t.questionsAnswered * 1.5),
        peakMastery: Math.min(100, t.mastery + 5),
        currentMastery: t.mastery,
      };
    });

  const mistakeRecords: MistakeRecord[] = mistakes.map((m) => {
    const topic = topics.find((t) => t.name === m.topic);
    return {
      id: m.id,
      topicId: topic?.id ?? "unknown",
      domainId: topic ? slugify(topic.domain) : "unknown",
      questionId: m.id,
      questionSummary: m.question.slice(0, 80),
      userAnswer: m.yourAnswer,
      correctAnswer: m.correctAnswer,
      explanation: m.explanation,
      occurredAt: m.date,
      reviewCount: 0,
      lastReviewedAt: null,
      resolved: false,
    };
  });

  const weakConcepts: WeakConcept[] = mistakes.map((m) => {
    const topic = topics.find((t) => t.name === m.topic);
    return {
      conceptId: m.id,
      topicId: topic?.id ?? "unknown",
      domainId: topic ? slugify(topic.domain) : "unknown",
      label: m.topic,
      failureCount: 1,
      lastFailedAt: m.date,
      mastery: topic?.mastery ?? 0,
    };
  });

  const learningHistory: LearningHistoryEntry[] = activity.map((a) => ({
    id: a.id,
    certificationId,
    activityType: mapActivityType(a.type),
    description: a.description,
    occurredAt: a.timestamp,
  }));

  return {
    userId,
    certificationId,
    studiedTopics,
    mistakes: mistakeRecords,
    weakConcepts,
    learningHistory,
    lastUpdatedAt: new Date().toISOString(),
  };
}

export function buildLegacyBrainContext(): BrainContext {
  const profile = adaptLegacyUserProfile();
  const content = adaptLegacyContent();
  const progress = adaptLegacyProgressSnapshot(profile.targetCertificationId);
  const memory = adaptLegacyMemory(profile.id, profile.targetCertificationId);

  contentEngine.registerCertification(content);
  aiMemoryEngine.initialize(memory);

  return { profile, progress, content, memory };
}

function estimateDaysSinceStudy(mastery: number, questionsAnswered: number): number {
  if (questionsAnswered === 0) return 999;
  if (mastery >= 85) return Math.floor(Math.random() * 7) + 3;
  if (mastery >= 70) return Math.floor(Math.random() * 10) + 5;
  if (mastery >= 55) return Math.floor(Math.random() * 5) + 2;
  return Math.floor(Math.random() * 3) + 1;
}

function mapActivityType(
  type: string
): LearningHistoryEntry["activityType"] {
  switch (type) {
    case "practice":
      return "question_answered";
    case "mock_exam":
      return "mock_exam_taken";
    case "study":
      return "lesson_completed";
    case "flashcard":
      return "flashcard_reviewed";
    default:
      return "study_session";
  }
}
