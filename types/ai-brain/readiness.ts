import type { ConfidenceLevel, RiskLevel } from "./common";

export type ReadinessFactor = {
  name: string;
  weight: number;
  score: number;
  contribution: number;
  description: string;
};

export type ReadinessAssessment = {
  certificationId: string;
  assessedAt: string;
  examDate: string;
  daysUntilExam: number;
  readinessScore: number;
  readinessTrend: number;
  passProbability: number;
  confidenceLevel: ConfidenceLevel;
  riskLevel: RiskLevel;
  factors: ReadinessFactor[];
  summary: string;
  recommendations: string[];
};

export type ReadinessInput = {
  certificationId: string;
  examDate: string;
  overallMastery: number;
  overallAccuracy: number;
  studyStreak: number;
  mockExamsCompleted: number;
  totalStudyHours: number;
  weakDomainCount: number;
  forgottenTopicCount: number;
  readinessTrend: number;
  totalDomains: number;
  domainsAboveThreshold: number;
};
