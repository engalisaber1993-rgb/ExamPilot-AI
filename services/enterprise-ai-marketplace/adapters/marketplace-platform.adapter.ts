/**
 * Enterprise AI Marketplace — adapter to existing marketplace platform.
 * Read-only bridge — does not modify marketplace-platform architecture.
 */

import type { IEamMarketplacePlatformAdapter } from "@/types/enterprise-ai-marketplace";
import type { IMarketplacePlatformService } from "@/types/marketplace-platform";
import { marketplacePlatformService } from "@/services/marketplace-platform";

export function createEamMarketplacePlatformAdapter(
  marketplace?: IMarketplacePlatformService
): IEamMarketplacePlatformAdapter {
  const service = marketplace ?? marketplacePlatformService;

  return {
    getMarketplaceService() {
      return service;
    },
    async syncListingToLegacy(listingId) {
      void listingId;
      // Optional sync hook — delegates to existing platform without modification
    },
  };
}
