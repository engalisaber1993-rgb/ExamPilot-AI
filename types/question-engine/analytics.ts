/**
 * Enterprise Question Engine — analytics types.
 */

import type { AnalyticsPeriod } from "./enums";

/** Per-question attempt record for analytics. */
export type QuestionAttemptRecord = {
  id: string;
  userId: string;
  questionId: string;
  sessionId: string;
  topicId?: string;
  domainId?: string;
  certificationId?: string;
  correct: boolean;
  timeSpentSeconds: number;
  difficulty?: string;
  answeredAt: string;
};

/** Topic-level analytics. */
export type TopicAnalytics = {
  topicId: string;
  topicName?: string;
  domainId?: string;
  questionsAnswered: number;
  correctCount: number;
  accuracy: number;
  averageTimeSeconds: number;
  mastery: number;
  trend: "improving" | "stable" | "declining";
};

/** Domain-level analytics. */
export type DomainAnalytics = {
  domainId: string;
  domainName?: string;
  questionsAnswered: number;
  accuracy: number;
  mastery: number;
  topicCount: number;
  weakTopicCount: number;
};

/** Progress snapshot for a time period. */
export type ProgressSnapshot = {
  userId: string;
  period: AnalyticsPeriod;
  capturedAt: string;
  questionsAnswered: number;
  correctCount: number;
  accuracy: number;
  averageTimeSeconds: number;
  studyMinutes: number;
  sessionsCompleted: number;
};

/** Learning trend data point. */
export type LearningTrendPoint = {
  date: string;
  questionsAnswered: number;
  accuracy: number;
  studyMinutes: number;
};

/** Comprehensive user analytics dashboard data. */
export type UserAnalytics = {
  userId: string;
  certificationId?: string;
  programId?: string;
  overallAccuracy: number;
  averageSpeedSeconds: number;
  weakTopics: TopicAnalytics[];
  strongTopics: TopicAnalytics[];
  passPrediction: number;
  readinessScore: number;
  averageTimePerQuestion: number;
  learningTrend: LearningTrendPoint[];
  dailyProgress: ProgressSnapshot[];
  weeklyProgress: ProgressSnapshot[];
  monthlyProgress: ProgressSnapshot[];
  totalQuestionsAnswered: number;
  totalStudyMinutes: number;
  currentStreak: number;
};

/** Analytics query parameters. */
export type AnalyticsQuery = {
  userId: string;
  certificationId?: string;
  programId?: string;
  topicIds?: string[];
  domainIds?: string[];
  period?: AnalyticsPeriod;
  fromDate?: string;
  toDate?: string;
};

/** Readiness assessment input. */
export type ReadinessInput = {
  userId: string;
  certificationId?: string;
  programId?: string;
  targetExamDate?: string;
};

/** Readiness assessment output. */
export type ReadinessAssessment = {
  userId: string;
  readinessScore: number;
  passPrediction: number;
  confidenceLevel: "low" | "medium" | "high";
  weakAreas: string[];
  recommendedStudyHours: number;
  factors: ReadinessFactor[];
};

export type ReadinessFactor = {
  name: string;
  score: number;
  weight: number;
  description: string;
};
