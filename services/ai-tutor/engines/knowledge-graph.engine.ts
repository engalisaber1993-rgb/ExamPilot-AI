/**
 * Enterprise AI Tutor Platform — Knowledge graph navigation engine.
 */

import type {
  IContentEngineTutorAdapter,
  IKnowledgeGraphNavigationEngine,
  KnowledgeGraphNavigationRequest,
  KnowledgeGraphNavigationResult,
} from "@/types/ai-tutor";
import { KnowledgeGraphDirection } from "@/types/ai-tutor";
import { success } from "../utils/tutor.utils";

export function createKnowledgeGraphNavigationEngine(
  contentAdapter: IContentEngineTutorAdapter
): IKnowledgeGraphNavigationEngine {
  return {
    async navigate(request) {
      const { questionId, certificationId, topicId, maxDepth = 3 } = request;

      const graphResult = await contentAdapter.getKnowledgeGraph(certificationId);
      if (!graphResult.success) return graphResult;

      const graph = graphResult.data;
      if (!graph) {
        return success({
          questionId,
          nodes: [],
          suggestedPath: [],
        });
      }

      const startNode = graph.nodes.find(
        (n) => n.topicId === topicId || n.id === topicId
      );

      if (!startNode) {
        return success({
          questionId,
          graphId: graph.id,
          nodes: graph.nodes.slice(0, maxDepth).map((n) => ({
            nodeId: n.id,
            label: n.label,
            entityType: n.entityType,
            direction: KnowledgeGraphDirection.RELATED,
            weight: 1,
            topicId: n.topicId,
          })),
          suggestedPath: graph.nodes.slice(0, maxDepth).map((n) => n.id),
        });
      }

      const relatedRelations = graph.relations.filter(
        (r) => r.sourceNodeId === startNode.id || r.targetNodeId === startNode.id
      );

      const nodes = relatedRelations.slice(0, maxDepth * 2).map((rel) => {
        const targetId =
          rel.sourceNodeId === startNode.id ? rel.targetNodeId : rel.sourceNodeId;
        const targetNode = graph.nodes.find((n) => n.id === targetId);

        return {
          nodeId: targetId,
          label: targetNode?.label ?? targetId,
          entityType: targetNode?.entityType ?? ("concept" as const),
          direction: mapRelationType(rel.type),
          weight: rel.weight,
          topicId: targetNode?.topicId,
        };
      });

      const suggestedPath = [startNode.id, ...nodes.map((n) => n.nodeId)];

      return success({
        questionId,
        graphId: graph.id,
        nodes,
        suggestedPath,
      });
    },
  };
}

function mapRelationType(
  type: string
): (typeof KnowledgeGraphDirection)[keyof typeof KnowledgeGraphDirection] {
  switch (type) {
    case "prerequisite":
      return KnowledgeGraphDirection.PREREQUISITES;
    case "extends":
      return KnowledgeGraphDirection.EXTENSIONS;
    case "contrasts":
      return KnowledgeGraphDirection.CONTRASTS;
    default:
      return KnowledgeGraphDirection.RELATED;
  }
}

export const knowledgeGraphNavigationEngine = createKnowledgeGraphNavigationEngine({
  getKnowledgeGraph: async () => success(null),
  getRelatedResources: async () => success([]),
  getRelatedFlashcards: async () => success([]),
});
