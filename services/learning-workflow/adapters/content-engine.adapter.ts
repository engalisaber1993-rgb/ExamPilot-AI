/**
 * Enterprise Learning Workflow Engine — Content Engine adapter.
 */

import type { LearningResource } from "@/types/content";
import type { IContentEngineWorkflowAdapter } from "@/types/learning-workflow";

export function createContentEngineWorkflowAdapter(): IContentEngineWorkflowAdapter {
  return {
    fromLearningResources(resources) {
      return resources;
    },

    filterByTopic(resources, topicIds) {
      const topicSet = new Set(topicIds);
      return resources.filter((r) =>
        r.metadata.tags.some((tag) => topicSet.has(tag))
      );
    },
  };
}

export const contentEngineWorkflowAdapter = createContentEngineWorkflowAdapter();
