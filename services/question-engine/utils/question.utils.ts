/**
 * Enterprise Question Engine — shared utilities.
 */

import { createHash, randomUUID } from "crypto";

import type { EnterpriseQuestion } from "@/types/question-engine";
import {
  QuestionErrorCode,
  type QuestionServiceError,
  type QuestionServiceResult,
} from "@/types/question-engine";

export function createServiceError(
  code: string,
  message: string,
  details?: Record<string, unknown>
): QuestionServiceError {
  return { code, message, details };
}

export function success<T>(data: T): QuestionServiceResult<T> {
  return { success: true, data };
}

export function failure<T>(error: QuestionServiceError): QuestionServiceResult<T> {
  return { success: false, error };
}

export function generateQuestionId(): string {
  return randomUUID();
}

export function generateSessionId(): string {
  return randomUUID();
}

export function nowIso(): string {
  return new Date().toISOString();
}

/** Normalize answer for comparison across question types. */
export function normalizeAnswer(
  answer: string | string[] | Record<string, string>
): string {
  if (typeof answer === "string") return answer.trim().toLowerCase();
  if (Array.isArray(answer)) {
    return [...answer].map((a) => a.trim().toLowerCase()).sort().join("|");
  }
  return Object.entries(answer)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}:${v.trim().toLowerCase()}`)
    .join("|");
}

/** Compute content fingerprint for duplicate detection. */
export function computeQuestionFingerprint(question: EnterpriseQuestion): string {
  const payload = [
    question.originalQuestion.trim().toLowerCase(),
    question.type,
    ...question.originalChoices
      .map((c) => c.originalText.trim().toLowerCase())
      .sort(),
    normalizeAnswer(question.correctAnswer),
  ].join("::");

  return createHash("sha256").update(payload).digest("hex");
}

/** Simple Jaccard similarity for duplicate detection. */
export function textSimilarity(a: string, b: string): number {
  const tokensA = new Set(a.toLowerCase().split(/\s+/).filter(Boolean));
  const tokensB = new Set(b.toLowerCase().split(/\s+/).filter(Boolean));
  if (tokensA.size === 0 && tokensB.size === 0) return 1;
  if (tokensA.size === 0 || tokensB.size === 0) return 0;

  let intersection = 0;
  for (const token of tokensA) {
    if (tokensB.has(token)) intersection++;
  }
  const union = tokensA.size + tokensB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

/** Default empty keyword set. */
export function emptyKeywordSet() {
  return {
    keyword: "",
    memoryTrigger: "",
    quickRecall: "",
    conceptLink: undefined,
    commonMistake: undefined,
    examTip: undefined,
  };
}

/** Default empty explanation set. */
export function emptyExplanationSet() {
  return {
    correctExplanation: "",
    wrongAnswerAnalyses: [],
    conceptReview: undefined,
    memoryTrick: undefined,
    relatedTopicIds: [],
    relatedQuestionIds: [],
    referenceResources: [],
  };
}

/** Create a minimal valid EnterpriseQuestion skeleton. */
export function createQuestionSkeleton(
  partial: Partial<EnterpriseQuestion> & Pick<EnterpriseQuestion, "originalQuestion" | "type">
): EnterpriseQuestion {
  const now = nowIso();
  return {
    id: partial.id ?? generateQuestionId(),
    version: partial.version ?? 1,
    originalLanguage: partial.originalLanguage ?? "en",
    currentLanguage: partial.currentLanguage ?? partial.originalLanguage ?? "en",
    originalQuestion: partial.originalQuestion,
    localizedQuestion: partial.localizedQuestion,
    originalChoices: partial.originalChoices ?? [],
    localizedChoices: partial.localizedChoices,
    correctAnswer: partial.correctAnswer ?? "",
    type: partial.type,
    explanation: partial.explanation,
    aiExplanation: partial.aiExplanation,
    keywordSet: partial.keywordSet ?? emptyKeywordSet(),
    explanationSet: partial.explanationSet ?? emptyExplanationSet(),
    memoryHint: partial.memoryHint,
    difficulty: partial.difficulty ?? "medium",
    estimatedTimeSeconds: partial.estimatedTimeSeconds ?? 60,
    points: partial.points ?? 1,
    context: partial.context ?? {},
    tags: partial.tags ?? [],
    source: partial.source ?? "manual",
    author: partial.author,
    visibility: partial.visibility ?? "private",
    status: partial.status ?? "draft",
    communityRating: partial.communityRating,
    qualityScore: partial.qualityScore,
    verified: partial.verified ?? false,
    official: partial.official ?? false,
    attachments: partial.attachments ?? [],
    images: partial.images ?? [],
    tables: partial.tables ?? [],
    equations: partial.equations ?? [],
    relatedQuestionIds: partial.relatedQuestionIds ?? [],
    learningResourceRefs: partial.learningResourceRefs ?? [],
    metadata: partial.metadata,
    createdAt: partial.createdAt ?? now,
    updatedAt: partial.updatedAt ?? now,
  };
}

export { QuestionErrorCode };
