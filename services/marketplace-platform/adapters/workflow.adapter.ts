/**
 * Marketplace workflow adapter — implements IMarketplaceWorkflowAdapter.
 * Consumes marketplace store without modifying learning-workflow engine.
 */

import type { IMarketplaceWorkflowAdapter } from "@/types/learning-workflow";
import type { IMarketplaceStore } from "@/types/marketplace-platform";
import { ProductStatus, ProductVisibility } from "@/types/marketplace-platform";

export function createMarketplaceWorkflowAdapter(
  store: IMarketplaceStore
): IMarketplaceWorkflowAdapter {
  return {
    async getCommunityResourceIds(topicIds) {
      const result = await store.products.list({ pageSize: 1000 });
      const community = result.items.filter(
        (p) =>
          p.status === ProductStatus.PUBLISHED &&
          (p.visibility === ProductVisibility.COMMUNITY ||
            p.visibility === ProductVisibility.FREE) &&
          p.topicIds.some((id) => topicIds.includes(id))
      );
      return community.map((p) => p.contentRef?.resourceId ?? p.id);
    },

    async getOfficialResourceIds(certificationId) {
      const result = await store.products.list({
        certificationId,
        isOfficial: true,
        status: ProductStatus.PUBLISHED,
        pageSize: 1000,
      });
      return result.items.map((p) => p.contentRef?.resourceId ?? p.id);
    },
  };
}
