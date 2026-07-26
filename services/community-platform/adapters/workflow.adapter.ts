/**
 * Community platform — learning workflow adapter.
 */

import type { ICommunityWorkflowAdapter } from "@/types/community-platform";
import type { ILearningWorkflowService } from "@/types/learning-workflow";

import { success } from "../utils/community.utils";

export function createCommunityWorkflowAdapter(
  workflowService?: ILearningWorkflowService
): ICommunityWorkflowAdapter {
  void workflowService;

  return {
    async getUserProgressSnapshot(_userId) {
      return success({});
    },
    async getRecommendedTopicIds(_userId) {
      return success([]);
    },
  };
}
