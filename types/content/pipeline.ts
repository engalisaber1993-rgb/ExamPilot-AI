/**
 * Universal Content Engine — pipeline input/output types.
 * Models the Import → Validate → Parse → Extract → Classify → Transform → Store → Publish flow.
 */

import type {
  ContentSource,
  ContentVisibility,
  EducationContext,
  ImportStatus,
  LearningOutputType,
  PipelineStage,
} from "./enums";
import type { LearningResource } from "./learning-resource";
import type { ContentMetadata } from "./metadata";
import type {
  Course,
  Chapter,
  Lesson,
  Topic,
  Question,
  Flashcard,
  Summary,
  Keyword,
  MindMapNode,
} from "./entities";
import type { KnowledgeGraph } from "./knowledge-graph";

/** Raw import request — any source format. */
export type ContentImportRequest = {
  source: ContentSource;
  /** Raw bytes, text, URL, or file reference depending on source */
  payload: unknown;
  filename?: string;
  mimeType?: string;
  visibility: ContentVisibility;
  educationContext: EducationContext;
  programId: string;
  programName: string;
  language?: string;
  authorId?: string;
  organizationId?: string;
  tags?: string[];
  /** Which learning outputs to generate from this import */
  targetOutputs?: LearningOutputType[];
  customFields?: Record<string, unknown>;
};

/** Normalized raw document after import (pre-parse). */
export type ImportedDocument = {
  id: string;
  request: ContentImportRequest;
  rawContent: string;
  checksum: string;
  importedAt: string;
};

/** Result of a single pipeline stage. */
export type StageResult<T = unknown> = {
  stage: PipelineStage;
  success: boolean;
  data?: T;
  errors: PipelineError[];
  warnings: string[];
  durationMs: number;
};

export type PipelineError = {
  code: string;
  message: string;
  stage: PipelineStage;
  recoverable: boolean;
};

/** Output of the parse stage — structured but unclassified document tree. */
export type ParsedDocument = {
  importId: string;
  title: string;
  sections: ParsedSection[];
  rawText: string;
  parsedAt: string;
};

export type ParsedSection = {
  id: string;
  title: string;
  content: string;
  level: number;
  children: ParsedSection[];
};

/** Output of the extract stage — typed entities before classification. */
export type ExtractedContent = {
  importId: string;
  courses: Course[];
  chapters: Chapter[];
  lessons: Lesson[];
  topics: Topic[];
  questions: Question[];
  flashcards: Flashcard[];
  summaries: Summary[];
  keywords: Keyword[];
  mindMapNodes: MindMapNode[];
  knowledgeGraphs: KnowledgeGraph[];
  extractedAt: string;
};

/** Output of the classify stage — entities tagged with domains and confidence. */
export type ClassifiedContent = ExtractedContent & {
  classifications: ContentClassification[];
  classifiedAt: string;
};

export type ContentClassification = {
  entityId: string;
  entityType: string;
  domain: string;
  subDomain?: string;
  confidence: number;
  suggestedTags: string[];
};

/** Output of the transform stage — platform-ready learning resources. */
export type TransformedContent = {
  importId: string;
  resources: LearningResource[];
  outputManifest: OutputManifest;
  transformedAt: string;
};

export type OutputManifest = {
  [K in LearningOutputType]?: {
    resourceIds: string[];
    ready: boolean;
  };
};

/** Final pipeline result after store and publish. */
export type ContentPipelineResult = {
  importId: string;
  status: ImportStatus;
  metadata: ContentMetadata;
  stages: StageResult[];
  transformed?: TransformedContent;
  publishedResourceIds: string[];
  completedAt: string;
};

/** Options for pipeline execution. */
export type PipelineOptions = {
  skipStages?: PipelineStage[];
  dryRun?: boolean;
  targetOutputs?: LearningOutputType[];
};
