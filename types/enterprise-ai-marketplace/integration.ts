/**
 * Enterprise AI Marketplace — integration adapter contracts.
 */

import type { IMarketplacePlatformService } from "@/types/marketplace-platform";

/** Bridge to existing marketplace platform without modifying it. */
export interface IEamMarketplacePlatformAdapter {
  getMarketplaceService(): IMarketplacePlatformService;
  syncListingToLegacy?(listingId: string): Promise<void>;
}

export type EamAdapterDependencies = {
  marketplacePlatform?: IMarketplacePlatformService;
};
