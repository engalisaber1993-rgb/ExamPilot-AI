/**
 * Universal Content Engine — knowledge graph types.
 * Links concepts, topics, and relationships for AI Tutor and analytics.
 */

export type KnowledgeGraphRelation = {
  id: string;
  sourceNodeId: string;
  targetNodeId: string;
  type: "prerequisite" | "related" | "part_of" | "extends" | "contrasts";
  weight: number;
};

export type KnowledgeGraphNode = {
  id: string;
  label: string;
  topicId?: string;
  entityType: "concept" | "topic" | "skill" | "fact";
  properties?: Record<string, unknown>;
};

/** Graph of interconnected concepts derived from imported content. */
export type KnowledgeGraph = {
  id: string;
  courseId: string;
  title: string;
  nodes: KnowledgeGraphNode[];
  relations: KnowledgeGraphRelation[];
  version: string;
  createdAt: string;
  updatedAt: string;
};
