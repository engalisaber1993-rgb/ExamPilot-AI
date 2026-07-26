import type {
  ConfidenceLevel,
  PriorityLevel,
  RecommendationCategory,
} from "./common";

export type StudyRecommendation = {
  id: string;
  category: RecommendationCategory;
  priority: PriorityLevel;
  title: string;
  description: string;
  rationale: string;
  topicId?: string;
  domainId?: string;
  contentType: string;
  estimatedMinutes: number;
  estimatedImpact: string;
  actionLabel: string;
  actionHref: string;
  expiresAt: string;
  confidence: ConfidenceLevel;
};

export type DailyRecommendations = {
  generatedAt: string;
  certificationId: string;
  studyToday: StudyRecommendation[];
  toReview: StudyRecommendation[];
  toPractice: StudyRecommendation[];
  totalEstimatedMinutes: number;
  suggestedMockExamDate: string | null;
  summary: string;
};

export type RecommendationContext = {
  certificationId: string;
  examDate: string;
  daysUntilExam: number;
  dailyAvailableMinutes: number;
  readinessScore: number;
};
