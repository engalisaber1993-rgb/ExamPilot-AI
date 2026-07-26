/**
 * Community platform — marketplace adapter.
 */

import type { ICommunityMarketplaceAdapter, LearningShare } from "@/types/community-platform";
import type { IMarketplacePlatformService } from "@/types/marketplace-platform";

import { success } from "../utils/community.utils";

export function createCommunityMarketplaceAdapter(
  marketplaceService?: IMarketplacePlatformService
): ICommunityMarketplaceAdapter {
  void marketplaceService;

  return {
    async getCommunityResourceIds(_topicIds) {
      return success([]);
    },
    async linkLearningShare(share: LearningShare) {
      return success(share.id);
    },
  };
}
