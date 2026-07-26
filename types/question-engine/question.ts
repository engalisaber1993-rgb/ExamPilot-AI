/**
 * Enterprise Question Engine — core question model.
 * Supports any certification, university course, school subject, or training program.
 */

import type {
  QuestionDifficulty,
  QuestionSource,
  QuestionStatus,
  QuestionType,
  QuestionVisibility,
} from "./enums";
import type { LocalizedChoice } from "./localization";
import type { QuestionExplanationSet } from "./explanation";
import type { QuestionKeywordSet } from "./keyword";

/** Rich media attachment on a question. */
export type QuestionAttachment = {
  id: string;
  type: "image" | "document" | "audio" | "video" | "link";
  url: string;
  caption?: string;
  altText?: string;
  sortOrder: number;
};

/** Embedded table data for table-based questions. */
export type QuestionTable = {
  id: string;
  headers: string[];
  rows: string[][];
  caption?: string;
};

/** LaTeX or MathML equation block. */
export type QuestionEquation = {
  id: string;
  latex?: string;
  mathml?: string;
  description?: string;
};

/** Reference to a related learning resource. */
export type LearningResourceReference = {
  resourceId: string;
  resourceType: "course" | "lesson" | "topic" | "summary" | "flashcard" | "video" | "document";
  title?: string;
  url?: string;
};

/** Program context — generic hierarchy anchor. */
export type ProgramContext = {
  /** Certification, degree, or program identifier. */
  certification?: string;
  certificationName?: string;
  /** Training program or curriculum identifier. */
  program?: string;
  programName?: string;
  /** Course within the program. */
  course?: string;
  courseName?: string;
  /** Topic within the course. */
  topic?: string;
  topicName?: string;
  /** Subtopic granularity. */
  subtopic?: string;
  subtopicName?: string;
  /** Domain or competency area. */
  domain?: string;
  domainName?: string;
};

/**
 * Enterprise question — full assessment item model.
 * Distinct from Content Engine `Question` and Prisma `Question` entity.
 */
export type EnterpriseQuestion = {
  id: string;
  version: number;

  /** Language metadata */
  originalLanguage: string;
  currentLanguage: string;

  /** Question content */
  originalQuestion: string;
  localizedQuestion?: string;
  originalChoices: LocalizedChoice[];
  localizedChoices?: LocalizedChoice[];

  /** Answer data — shape depends on QuestionType */
  correctAnswer: string | string[] | Record<string, string>;
  type: QuestionType;

  /** Enrichment */
  explanation?: string;
  aiExplanation?: string;
  keywordSet: QuestionKeywordSet;
  explanationSet: QuestionExplanationSet;
  memoryHint?: string;

  /** Assessment metadata */
  difficulty: QuestionDifficulty;
  estimatedTimeSeconds: number;
  points: number;

  /** Program hierarchy */
  context: ProgramContext;
  tags: string[];

  /** Provenance */
  source: QuestionSource;
  author?: string;
  visibility: QuestionVisibility;
  status: QuestionStatus;

  /** Quality signals */
  communityRating?: number;
  qualityScore?: number;
  verified: boolean;
  official: boolean;

  /** Rich content */
  attachments: QuestionAttachment[];
  images: QuestionAttachment[];
  tables: QuestionTable[];
  equations: QuestionEquation[];

  /** Relationships */
  relatedQuestionIds: string[];
  learningResourceRefs: LearningResourceReference[];

  /** Extensibility */
  metadata?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
};

/** Lightweight question reference for lists and navigation. */
export type QuestionRef = {
  id: string;
  version: number;
  type: QuestionType;
  difficulty: QuestionDifficulty;
  topic?: string;
  domain?: string;
  tags: string[];
  verified: boolean;
  official: boolean;
};

/** Question version history entry. */
export type QuestionVersion = {
  questionId: string;
  version: number;
  snapshot: EnterpriseQuestion;
  changedBy?: string;
  changeReason?: string;
  createdAt: string;
};

/** Duplicate detection result. */
export type DuplicateMatch = {
  questionId: string;
  matchedQuestionId: string;
  similarity: number;
  matchLevel: import("./enums").DuplicateMatchLevel;
  matchedFields: string[];
};

/** Import mapping for bulk question ingestion. */
export type QuestionImportMapping = {
  sourceFormat: "csv" | "json" | "qti" | "gift" | "aiken" | "custom";
  fieldMap: Record<string, string>;
  defaultLanguage: string;
  defaultContext: Partial<ProgramContext>;
  defaultVisibility: QuestionVisibility;
  defaultSource: QuestionSource;
};

/** Query filters for question bank search. */
export type QuestionBankQuery = {
  certification?: string;
  program?: string;
  course?: string;
  topic?: string;
  subtopic?: string;
  domain?: string;
  type?: QuestionType | QuestionType[];
  difficulty?: QuestionDifficulty | QuestionDifficulty[];
  tags?: string[];
  source?: QuestionSource | QuestionSource[];
  visibility?: QuestionVisibility | QuestionVisibility[];
  verified?: boolean;
  official?: boolean;
  language?: string;
  search?: string;
  author?: string;
  minQualityScore?: number;
  relatedToQuestionId?: string;
  cursor?: string;
  limit?: number;
};

/** Paginated question bank result. */
export type QuestionBankResult = {
  items: QuestionRef[];
  totalCount: number;
  nextCursor?: string;
};
