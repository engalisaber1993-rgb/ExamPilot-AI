/**
 * Enterprise Learning Workflow Engine — input context types.
 * Aggregates student state from across the platform without coupling to source modules.
 */

import type { StudentProfile } from "@/types/ai-brain";
import type { LearningResource } from "@/types/content";
import type { CertificationConfig } from "@/types/certification";

/** Topic performance signal for workflow decisions. */
export type TopicPerformance = {
  topicId: string;
  domainId?: string;
  topicName: string;
  accuracy: number;
  attemptsCount: number;
  lastStudiedAt?: string;
  masteryLevel: number;
};

/** Completed learning resource reference. */
export type CompletedResourceRef = {
  resourceId: string;
  resourceType: string;
  topicId?: string;
  completedAt: string;
  timeSpentMinutes: number;
};

/** Question attempt summary for workflow planning. */
export type QuestionHistorySummary = {
  totalAttempts: number;
  correctCount: number;
  accuracy: number;
  averageTimeSeconds: number;
  recentTopicIds: string[];
  lastAttemptAt?: string;
};

/** Mistake bank summary for revision scheduling. */
export type MistakeBankSummary = {
  totalMistakes: number;
  unresolvedCount: number;
  topicIds: string[];
  oldestUnresolvedAt?: string;
};

/** Bookmark summary for review prioritization. */
export type BookmarkSummary = {
  totalBookmarks: number;
  topicIds: string[];
  recentBookmarkIds: string[];
};

/** Mock exam result summary. */
export type MockExamResultSummary = {
  examId: string;
  score: number;
  maxScore: number;
  percentage: number;
  completedAt: string;
  weakDomainIds: string[];
  strongDomainIds: string[];
};

/** AI Brain recommendation snapshot for workflow integration. */
export type AiRecommendationSnapshot = {
  topicIds: string[];
  resourceIds: string[];
  rationale: string;
  capturedAt: string;
};

/** Full workflow input context — assembled by orchestrator or adapters. */
export type WorkflowContext = {
  userId: string;
  certificationId: string;
  studentProfile: StudentProfile;
  examDate: string;
  targetScore: number;
  currentReadiness: number;
  weakAreas: TopicPerformance[];
  strongAreas: TopicPerformance[];
  studyTimePerDayMinutes: number;
  completedResources: CompletedResourceRef[];
  questionHistory: QuestionHistorySummary;
  mistakeBank: MistakeBankSummary;
  bookmarks: BookmarkSummary;
  mockExamResults: MockExamResultSummary[];
  aiRecommendations: AiRecommendationSnapshot;
  learningResources: LearningResource[];
  certificationMetadata: CertificationConfig;
  /** Optional stress level 0–100 reported by student or inferred. */
  stressLevel?: number;
  /** Days until exam — computed if not provided. */
  daysUntilExam?: number;
};

/** Partial context for incremental updates. */
export type WorkflowContextPatch = Partial<
  Omit<WorkflowContext, "userId" | "certificationId">
>;

/** Query for retrieving stored workflow state. */
export type WorkflowStateQuery = {
  userId: string;
  certificationId: string;
  fromDate?: string;
  toDate?: string;
};
