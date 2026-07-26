/**
 * Community platform — AI Brain adapter.
 */

import type { ICommunityAiBrainAdapter } from "@/types/community-platform";
import type { BrainContext } from "@/types/ai-brain";

import { success } from "../utils/community.utils";

export function createCommunityAiBrainAdapter(
  brainContext?: BrainContext
): ICommunityAiBrainAdapter {
  void brainContext;

  return {
    async getRecommendations(_userId) {
      return success([]);
    },
    async getWeakAreaTopics(_userId) {
      return success([]);
    },
  };
}
