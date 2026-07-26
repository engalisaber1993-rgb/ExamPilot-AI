/**
 * Enterprise AI Tutor Platform — core domain models.
 * Every enriched question carries the full tutoring payload.
 */

import type { QuestionDifficulty } from "@/types/question-engine";
import type { EntityId } from "@/types/certification-management";
import type {
  KnowledgeGraphDirection,
  ReadinessImpactLevel,
  TutorExplanationDepth,
  TutorInteractionMode,
  TutorSessionStatus,
  WeakAreaSeverity,
} from "./enums";

/** Per-choice analysis explaining why each option is correct or incorrect. */
export type TutorChoiceAnalysis = {
  choiceId: string;
  choiceText: string;
  isCorrect: boolean;
  explanation: string;
  /** Present when isCorrect is false — why this choice is wrong. */
  whyWrong?: string;
};

/** Certification reference resolved for a question. */
export type TutorCertificationReference = {
  certificationId: EntityId;
  certificationCode: string;
  certificationName: string;
  providerId?: EntityId;
  providerName?: string;
  examVersionId?: EntityId;
  examVersionLabel?: string;
};

/** Official blueprint section reference for exam alignment. */
export type TutorBlueprintReference = {
  blueprintId: EntityId;
  blueprintName: string;
  sectionId?: EntityId;
  sectionName?: string;
  weightPercent?: number;
  isOfficial: boolean;
};

/** Related question reference for knowledge graph navigation. */
export type TutorRelatedQuestion = {
  questionId: EntityId;
  keyword?: string;
  topicId?: EntityId;
  topicName?: string;
  difficulty?: QuestionDifficulty;
  relevanceScore: number;
};

/** Related flashcard reference for spaced repetition. */
export type TutorRelatedFlashcard = {
  flashcardId: EntityId;
  front: string;
  back?: string;
  topicId?: EntityId;
  relevanceScore: number;
};

/** Related learning resource reference. */
export type TutorRelatedResource = {
  resourceId: EntityId;
  title: string;
  resourceType: "document" | "video" | "article" | "course" | "flashcard" | "lesson" | "summary";
  url?: string;
  topicId?: EntityId;
  relevanceScore: number;
};

/** Weak area signal derived from learner performance. */
export type WeakAreaSignal = {
  topicId: EntityId;
  topicName: string;
  domainId?: EntityId;
  domainName?: string;
  severity: WeakAreaSeverity;
  accuracy: number;
  attemptsCount: number;
  rationale: string;
};

/** Readiness impact assessment for a question interaction. */
export type ReadinessImpact = {
  level: ReadinessImpactLevel;
  /** Projected readiness score delta (-100 to +100). */
  scoreDelta: number;
  /** Domain-level readiness contribution. */
  domainContribution: number;
  /** Topic-level readiness contribution. */
  topicContribution: number;
  rationale: string;
};

/** Personalized tutor recommendation. */
export type TutorRecommendation = {
  id: EntityId;
  category: "review" | "practice" | "concept" | "resource" | "flashcard";
  title: string;
  description: string;
  targetId?: EntityId;
  targetType?: "question" | "topic" | "resource" | "flashcard" | "domain";
  priority: number;
  estimatedMinutes: number;
  rationale: string;
};

/** Knowledge graph navigation node. */
export type KnowledgeGraphNavigationNode = {
  nodeId: EntityId;
  label: string;
  entityType: "concept" | "topic" | "skill" | "fact";
  direction: KnowledgeGraphDirection;
  weight: number;
  topicId?: EntityId;
};

/** Knowledge graph navigation result for a question. */
export type KnowledgeGraphNavigationResult = {
  questionId: EntityId;
  graphId?: EntityId;
  nodes: KnowledgeGraphNavigationNode[];
  /** Ordered path for recommended study sequence. */
  suggestedPath: EntityId[];
};

/**
 * Complete AI Tutor enrichment payload for a single question.
 * This is the flagship output of the orchestration layer.
 */
export type TutorQuestionEnrichment = {
  questionId: EntityId;
  questionVersion: number;

  /** Original question text — always English. */
  originalQuestion: string;
  /** User language translation of the question. */
  userLanguageTranslation: string;
  userLanguage: string;

  /** Primary keyword for recall. */
  keyword: string;
  difficulty: QuestionDifficulty;
  topic: string;
  topicId?: EntityId;
  domain: string;
  domainId?: EntityId;

  certificationReference: TutorCertificationReference;
  blueprintReference?: TutorBlueprintReference;

  /** Correct answer value or label. */
  correctAnswer: string;
  whyCorrect: string;
  /** Per-choice analysis — includes why every other choice is wrong. */
  choiceAnalyses: TutorChoiceAnalysis[];

  learningObjective: string;
  memoryTip: string;
  mnemonic: string;

  relatedQuestions: TutorRelatedQuestion[];
  relatedFlashcards: TutorRelatedFlashcard[];
  relatedResources: TutorRelatedResource[];

  recommendedReviewDate: string;
  weakAreaDetection: WeakAreaSignal[];
  readinessImpact: ReadinessImpact;
  estimatedStudyTimeMinutes: number;

  /** Context metadata for downstream consumers. */
  explanationDepth: TutorExplanationDepth;
  interactionMode: TutorInteractionMode;
  enrichedAt: string;
};

/** Batch enrichment result with pagination metadata. */
export type TutorBatchEnrichmentResult = {
  items: TutorQuestionEnrichment[];
  totalCount: number;
  failedQuestionIds: EntityId[];
};

/** Active tutor session state. */
export type TutorSession = {
  id: EntityId;
  userId: EntityId;
  certificationId: EntityId;
  status: TutorSessionStatus;
  userLanguage: string;
  explanationDepth: TutorExplanationDepth;
  interactionMode: TutorInteractionMode;
  questionIds: EntityId[];
  enrichedQuestionIds: EntityId[];
  recommendations: TutorRecommendation[];
  startedAt: string;
  lastActivityAt: string;
  completedAt?: string;
  metadata?: Record<string, unknown>;
};

/** Lightweight session summary for dashboards. */
export type TutorSessionSummary = {
  sessionId: EntityId;
  userId: EntityId;
  certificationId: EntityId;
  status: TutorSessionStatus;
  questionsReviewed: number;
  weakAreasDetected: number;
  averageReadinessImpact: number;
  totalStudyTimeMinutes: number;
  startedAt: string;
  completedAt?: string;
};
