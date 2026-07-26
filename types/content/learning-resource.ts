/**
 * Universal Content Engine — unified learning resource envelope.
 * Wraps any structured entity for storage, publishing, and downstream engines.
 */

import { ContentType } from "./enums";
import type { ContentVisibility, LearningOutputType } from "./enums";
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
import type { ContentMetadata } from "./metadata";

/** Payload union keyed by ContentType. */
export type LearningResourcePayload =
  | { type: typeof ContentType.COURSE; data: Course }
  | { type: typeof ContentType.CHAPTER; data: Chapter }
  | { type: typeof ContentType.LESSON; data: Lesson }
  | { type: typeof ContentType.TOPIC; data: Topic }
  | { type: typeof ContentType.QUESTION; data: Question }
  | { type: typeof ContentType.FLASHCARD; data: Flashcard }
  | { type: typeof ContentType.SUMMARY; data: Summary }
  | { type: typeof ContentType.KEYWORD; data: Keyword }
  | { type: typeof ContentType.MIND_MAP_NODE; data: MindMapNode }
  | { type: typeof ContentType.KNOWLEDGE_GRAPH; data: KnowledgeGraph };

/** Published or stored learning artifact with visibility and output targets. */
export type LearningResource = {
  id: string;
  importId: string;
  payload: LearningResourcePayload;
  metadata: ContentMetadata;
  visibility: ContentVisibility;
  /** Which platform outputs this resource feeds */
  outputTargets: LearningOutputType[];
  version: number;
  createdAt: string;
  updatedAt: string;
};
