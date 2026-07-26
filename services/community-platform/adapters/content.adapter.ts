/**
 * Community platform — content engine adapter.
 */

import type { ICommunityContentAdapter, LearningResourceRef } from "@/types/community-platform";

import { success, validationFailed } from "../utils/community.utils";

export function createCommunityContentAdapter(): ICommunityContentAdapter {
  return {
    async resolveResource(ref) {
      return validationFailed(`Content resource resolution not wired: ${ref.resourceId}`);
    },
    async validateResourceRef(ref) {
      if (!ref.resourceId) return validationFailed("Resource ID required");
      return success(undefined as void);
    },
  };
}
