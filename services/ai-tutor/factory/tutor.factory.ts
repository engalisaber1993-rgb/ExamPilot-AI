/**
 * Enterprise AI Tutor Platform — entity factories.
 */

import type {
  TutorRecommendation,
  TutorSession,
  TutorSessionSummary,
} from "@/types/ai-tutor";
import {
  TutorExplanationDepth,
  TutorInteractionMode,
  TutorSessionStatus,
} from "@/types/ai-tutor";
import type { TutorSessionInput } from "@/types/ai-tutor";
import { generateTutorId, nowIso } from "../utils/tutor.utils";

export function createTutorSession(input: TutorSessionInput): TutorSession {
  const now = nowIso();
  return {
    id: generateTutorId("ses"),
    userId: input.userId,
    certificationId: input.certificationId,
    status: TutorSessionStatus.ACTIVE,
    userLanguage: input.userLanguage,
    explanationDepth: input.explanationDepth ?? TutorExplanationDepth.STANDARD,
    interactionMode: input.interactionMode ?? TutorInteractionMode.QUESTION_REVIEW,
    questionIds: input.questionIds ?? [],
    enrichedQuestionIds: [],
    recommendations: [],
    startedAt: now,
    lastActivityAt: now,
    metadata: input.metadata,
  };
}

export function createTutorRecommendation(
  partial: Omit<TutorRecommendation, "id"> & { id?: string }
): TutorRecommendation {
  return {
    id: partial.id ?? generateTutorId("rec"),
    category: partial.category,
    title: partial.title,
    description: partial.description,
    targetId: partial.targetId,
    targetType: partial.targetType,
    priority: partial.priority,
    estimatedMinutes: partial.estimatedMinutes,
    rationale: partial.rationale,
  };
}

export function createTutorSessionSummary(session: TutorSession): TutorSessionSummary {
  return {
    sessionId: session.id,
    userId: session.userId,
    certificationId: session.certificationId,
    status: session.status,
    questionsReviewed: session.enrichedQuestionIds.length,
    weakAreasDetected: 0,
    averageReadinessImpact: 0,
    totalStudyTimeMinutes: 0,
    startedAt: session.startedAt,
    completedAt: session.completedAt,
  };
}
