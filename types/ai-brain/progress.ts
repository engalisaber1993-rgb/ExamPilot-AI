import type { StudyActivityType } from "./common";

export type QuestionAttempt = {
  id: string;
  topicId: string;
  domainId: string;
  certificationId: string;
  correct: boolean;
  answeredAt: string;
  timeSpentSeconds: number;
  difficulty?: "easy" | "medium" | "hard";
};

export type StudySession = {
  id: string;
  certificationId: string;
  startedAt: string;
  endedAt: string;
  durationMinutes: number;
  activityType: StudyActivityType;
  topicIds: string[];
  questionsAnswered: number;
  correctAnswers: number;
};

export type TopicProgress = {
  topicId: string;
  topicName: string;
  domainId: string;
  domainName: string;
  mastery: number;
  questionsAnswered: number;
  totalQuestions: number;
  accuracy: number;
  lastStudiedAt: string | null;
  daysSinceLastStudy: number;
};

export type DomainProgress = {
  domainId: string;
  domainName: string;
  mastery: number;
  topicCount: number;
  topicsMastered: number;
  accuracy: number;
  totalQuestionsAnswered: number;
};

export type ProgressSnapshot = {
  certificationId: string;
  capturedAt: string;
  totalStudyMinutes: number;
  totalQuestionsAnswered: number;
  overallAccuracy: number;
  overallMastery: number;
  studyStreak: number;
  mockExamsCompleted: number;
  topics: TopicProgress[];
  domains: DomainProgress[];
  recentSessions: StudySession[];
  recentAttempts: QuestionAttempt[];
};

export type DomainAnalysis = {
  domainId: string;
  domainName: string;
  mastery: number;
  accuracy: number;
  trend: "improving" | "stable" | "declining";
  priority: number;
};

export type ProgressAnalysis = {
  snapshot: ProgressSnapshot;
  weakDomains: DomainAnalysis[];
  strongDomains: DomainAnalysis[];
  forgottenTopics: TopicProgress[];
  overallAccuracy: number;
  studyVelocity: number;
  consistencyScore: number;
  analyzedAt: string;
};
