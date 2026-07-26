/**
 * Enterprise AI Tutor Platform — Content Engine adapter.
 * Consumes Content Engine without modifying it.
 */

import type { IContentEngineTutorAdapter } from "@/types/ai-tutor";
import type { KnowledgeGraph } from "@/types/content";
import { ContentType } from "@/types/content";
import { universalContentEngine } from "@/services/content-engine";
import { success } from "../utils/tutor.utils";

export function createContentEngineTutorAdapter(): IContentEngineTutorAdapter {
  return {
    async getKnowledgeGraph(certificationId) {
      const resources = universalContentEngine.getAllStoredResources();
      const graphResource = resources.find(
        (r) =>
          r.payload.type === ContentType.KNOWLEDGE_GRAPH &&
          (r.metadata.programId === certificationId ||
            r.metadata.tags.includes(certificationId))
      );

      if (!graphResource || graphResource.payload.type !== ContentType.KNOWLEDGE_GRAPH) {
        return success(null);
      }

      return success(graphResource.payload.data as KnowledgeGraph);
    },

    async getRelatedResources(topicId, limit = 5) {
      const resources = universalContentEngine.getAllStoredResources();
      const related = resources
        .filter(
          (r) =>
            r.payload.type !== ContentType.FLASHCARD &&
            r.payload.type !== ContentType.KNOWLEDGE_GRAPH &&
            (r.metadata.customFields?.topicId === topicId ||
              r.metadata.tags.includes(topicId))
        )
        .slice(0, limit);

      return success(
        related.map((item) => ({
          id: item.id,
          title: item.metadata.title,
          type: item.payload.type,
          url: item.metadata.sourceUri,
        }))
      );
    },

    async getRelatedFlashcards(topicId, limit = 5) {
      const resources = universalContentEngine.getAllStoredResources();
      const flashcards = resources
        .filter(
          (r) =>
            r.payload.type === ContentType.FLASHCARD &&
            (r.metadata.customFields?.topicId === topicId ||
              r.metadata.tags.includes(topicId))
        )
        .slice(0, limit);

      return success(
        flashcards.map((item) => {
          const data =
            item.payload.type === ContentType.FLASHCARD
              ? item.payload.data
              : { front: item.metadata.title, back: "" };
          return {
            id: item.id,
            front: data.front,
            back: data.back,
          };
        })
      );
    },
  };
}

export const contentEngineTutorAdapter = createContentEngineTutorAdapter();
