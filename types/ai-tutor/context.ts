/**
 * Enterprise AI Tutor Platform — input context types.
 */

import type { StudentProfile } from "@/types/ai-brain";
import type { EntityId } from "@/types/certification-management";
import type { QuestionAttemptRecord } from "@/types/question-engine";
import type { WorkflowContext } from "@/types/learning-workflow";
import type {
  TutorExplanationDepth,
  TutorInteractionMode,
} from "./enums";

/** Full tutor context assembled from across the platform. */
export type TutorContext = {
  userId: EntityId;
  certificationId: EntityId;
  userLanguage: string;
  explanationDepth: TutorExplanationDepth;
  interactionMode: TutorInteractionMode;
  studentProfile: StudentProfile;
  workflowContext?: WorkflowContext;
  recentAttempts: QuestionAttemptRecord[];
  weakTopicIds: string[];
  strongTopicIds: string[];
  readinessScore: number;
  examDate?: string;
  targetScore?: number;
};

/** Request to enrich a single question. */
export type TutorEnrichmentRequest = {
  questionId: EntityId;
  context: TutorContext;
  /** Optional submitted answer for context-aware explanations. */
  submittedAnswer?: string;
  includeRelatedContent?: boolean;
  includeKnowledgeGraph?: boolean;
};

/** Request to enrich multiple questions in batch. */
export type TutorBatchEnrichmentRequest = {
  questionIds: EntityId[];
  context: TutorContext;
  includeRelatedContent?: boolean;
  includeKnowledgeGraph?: boolean;
};

/** Session creation input. */
export type TutorSessionInput = {
  userId: EntityId;
  certificationId: EntityId;
  userLanguage: string;
  explanationDepth?: TutorExplanationDepth;
  interactionMode?: TutorInteractionMode;
  questionIds?: EntityId[];
  metadata?: Record<string, unknown>;
};

/** Context patch for updating an active session. */
export type TutorSessionContextPatch = {
  explanationDepth?: TutorExplanationDepth;
  interactionMode?: TutorInteractionMode;
  questionIds?: EntityId[];
  metadata?: Record<string, unknown>;
};

/** Recommendation request scoped to learner context. */
export type TutorRecommendationRequest = {
  context: TutorContext;
  questionId?: EntityId;
  topicId?: EntityId;
  limit?: number;
};

/** Knowledge graph navigation request. */
export type KnowledgeGraphNavigationRequest = {
  questionId: EntityId;
  certificationId: EntityId;
  topicId?: EntityId;
  maxDepth?: number;
};
