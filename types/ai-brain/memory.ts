import type { StudyActivityType } from "./common";

export type MistakeRecord = {
  id: string;
  topicId: string;
  domainId: string;
  questionId: string;
  questionSummary: string;
  userAnswer: string;
  correctAnswer: string;
  explanation: string;
  occurredAt: string;
  reviewCount: number;
  lastReviewedAt: string | null;
  resolved: boolean;
};

export type TopicStudyRecord = {
  topicId: string;
  topicName: string;
  domainId: string;
  firstStudiedAt: string;
  lastStudiedAt: string;
  totalSessions: number;
  totalMinutes: number;
  peakMastery: number;
  currentMastery: number;
};

export type LearningHistoryEntry = {
  id: string;
  certificationId: string;
  activityType: StudyActivityType;
  topicId?: string;
  domainId?: string;
  description: string;
  occurredAt: string;
  metadata?: Record<string, string | number | boolean>;
};

export type WeakConcept = {
  conceptId: string;
  topicId: string;
  domainId: string;
  label: string;
  failureCount: number;
  lastFailedAt: string;
  mastery: number;
};

export type AIMemoryStore = {
  userId: string;
  certificationId: string;
  studiedTopics: TopicStudyRecord[];
  mistakes: MistakeRecord[];
  weakConcepts: WeakConcept[];
  learningHistory: LearningHistoryEntry[];
  lastUpdatedAt: string;
};

export type MemoryQuery = {
  userId: string;
  certificationId: string;
  topicId?: string;
  domainId?: string;
  since?: string;
  limit?: number;
};
