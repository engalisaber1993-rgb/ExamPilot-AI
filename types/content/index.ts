/**
 * Universal Content Engine — type barrel.
 * Re-exports all content-engine domain types.
 */

export {
  ContentSource,
  ContentType,
  ContentVisibility,
  EducationContext,
  PipelineStage,
  LearningOutputType,
  ImportStatus,
  QuestionFormat,
  DifficultyLevel,
} from "./enums";

export type {
  ContentSource as ContentSourceType,
  ContentType as ContentEntityType,
  ContentVisibility as ContentVisibilityType,
  EducationContext as EducationContextType,
  PipelineStage as PipelineStageType,
  LearningOutputType as LearningOutputTypeValue,
  ImportStatus as ImportStatusType,
  QuestionFormat as QuestionFormatType,
  DifficultyLevel as DifficultyLevelType,
} from "./enums";

export type {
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

export type {
  KnowledgeGraph,
  KnowledgeGraphNode,
  KnowledgeGraphRelation,
} from "./knowledge-graph";

export type { ContentMetadata } from "./metadata";

export type {
  LearningResource,
  LearningResourcePayload,
} from "./learning-resource";

export type {
  ContentImportRequest,
  ImportedDocument,
  StageResult,
  PipelineError,
  ParsedDocument,
  ParsedSection,
  ExtractedContent,
  ClassifiedContent,
  ContentClassification,
  TransformedContent,
  OutputManifest,
  ContentPipelineResult,
  PipelineOptions,
} from "./pipeline";
