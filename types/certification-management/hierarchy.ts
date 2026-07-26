/**
 * Enterprise Certification Management — hierarchy and relationship types.
 */

import type { EntityId } from "./common";
import type {
  Certification,
  Chapter,
  Domain,
  ExamBlueprint,
  ExamVersion,
  LearningOutcome,
  LearningPath,
  Lesson,
  Prerequisite,
  Program,
  Provider,
  Topic,
} from "./entities";
import type { Language } from "./common";

/** Full certification content hierarchy from provider to lessons. */
export type CertificationHierarchy = {
  certification: Certification;
  provider: Provider;
  program?: Program;
  domains: DomainHierarchyNode[];
  chapters: ChapterHierarchyNode[];
  prerequisites: Prerequisite[];
  learningOutcomes: LearningOutcome[];
  learningPaths: LearningPath[];
  examBlueprints: ExamBlueprint[];
  examVersions: ExamVersion[];
  languages: Language[];
};

/** Domain node with nested topics and resource counts. */
export type DomainHierarchyNode = {
  domain: Domain;
  topics: TopicHierarchyNode[];
};

/** Topic node with nested lessons and external resource references. */
export type TopicHierarchyNode = {
  topic: Topic;
  lessons: Lesson[];
};

/** Chapter node with nested lessons. */
export type ChapterHierarchyNode = {
  chapter: Chapter;
  lessons: Lesson[];
};

/** Lightweight tree reference for navigation and breadcrumbs. */
export type HierarchyNodeRef = {
  id: EntityId;
  type: "certification" | "domain" | "topic" | "chapter" | "lesson";
  code: string;
  parentId?: EntityId;
  sortOrder: number;
};

/** Complete hierarchy tree as flat navigable reference list. */
export type HierarchyTree = {
  certificationId: EntityId;
  nodes: HierarchyNodeRef[];
};

/** Downstream engine integration points (read-only references). */
export type CertificationIntegrationRefs = {
  certificationId: EntityId;
  questionIds: EntityId[];
  flashcardIds: EntityId[];
  resourceIds: EntityId[];
  mockExamIds: EntityId[];
  workflowTemplateId?: EntityId;
  aiTutorConfigId?: EntityId;
};

/** Aggregate counts for certification content inventory. */
export type CertificationContentStats = {
  certificationId: EntityId;
  domainCount: number;
  topicCount: number;
  chapterCount: number;
  lessonCount: number;
  prerequisiteCount: number;
  learningOutcomeCount: number;
  learningPathCount: number;
  examBlueprintCount: number;
  questionCount: number;
  flashcardCount: number;
  resourceCount: number;
  mockExamCount: number;
};
