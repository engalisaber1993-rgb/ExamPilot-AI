/**
 * Enterprise AI Marketplace — top-level orchestrator service.
 */

import type {
  EnterpriseAiMarketplaceDependencies,
  IEnterpriseAiMarketplaceService,
} from "@/types/enterprise-ai-marketplace";
import { DEFAULT_ENTERPRISE_AI_MARKETPLACE_CONFIG } from "@/types/enterprise-ai-marketplace";

import { prismaEnterpriseAiMarketplaceStore } from "@/lib/repositories/enterprise-ai-marketplace/prisma-enterprise-ai-marketplace.repository";
import { createEamMarketplacePlatformAdapter } from "./adapters/marketplace-platform.adapter";
import { createEamAiRankingEngine } from "./engines/ai-ranking.engine";
import { createEamMonetizationEngine } from "./engines/monetization.engine";
import { createEamSearchEngine } from "./engines/search.engine";
import { eamEventBus, createEamEventBus } from "./events/eam-event-bus";
import { createEamAdminService } from "./services/admin.service";
import { createEamAiRankingService } from "./services/ai-ranking.service";
import {
  createEamCompareService,
  createEamLibraryService,
  createEamRecentlyViewedService,
  createEamRecommendationService,
  createEamWishlistService,
} from "./services/buyer.service";
import { createEamCreatorDashboardService } from "./services/creator-dashboard.service";
import { createEamEnterpriseService } from "./services/enterprise.service";
import { createEamListingService } from "./services/listing.service";
import { createEamListingVersionService } from "./services/listing-version.service";
import { createEamSearchService } from "./services/search.service";
import { createEamSellerService } from "./services/seller.service";

export type { EnterpriseAiMarketplaceDependencies };

export function createEnterpriseAiMarketplaceService(
  deps: EnterpriseAiMarketplaceDependencies = {}
): IEnterpriseAiMarketplaceService {
  const config = { ...DEFAULT_ENTERPRISE_AI_MARKETPLACE_CONFIG, ...deps.config };
  const store = deps.store ?? prismaEnterpriseAiMarketplaceStore;
  const eventBus = deps.eventBus ?? eamEventBus;

  void createEamMarketplacePlatformAdapter(deps.marketplacePlatform);

  const aiRankingEngine = createEamAiRankingEngine();
  const searchEngine = createEamSearchEngine();
  const monetizationEngine = createEamMonetizationEngine();

  const seller = createEamSellerService(store);
  const listing = createEamListingService({ store, eventBus });
  const listingVersion = createEamListingVersionService(store);
  const aiRanking = createEamAiRankingService({ store, aiRankingEngine, eventBus });
  const search = createEamSearchService(store, searchEngine);
  const recommendation = createEamRecommendationService(store);
  const wishlist = createEamWishlistService(store);
  const compare = createEamCompareService(store, config);
  const recentlyViewed = createEamRecentlyViewedService(store);
  const library = createEamLibraryService(store);
  const creatorDashboard = createEamCreatorDashboardService({ store, eventBus });
  const enterprise = createEamEnterpriseService(store);
  const admin = createEamAdminService({ store, eventBus });

  return {
    seller,
    listing,
    listingVersion,
    aiRanking,
    search,
    recommendation,
    wishlist,
    compare,
    recentlyViewed,
    library,
    creatorDashboard,
    enterprise,
    admin,
    aiRankingEngine,
    searchEngine,
    monetizationEngine,
  };
}

export const enterpriseAiMarketplaceService = createEnterpriseAiMarketplaceService();

export {
  createEamEventBus,
  eamEventBus,
  prismaEnterpriseAiMarketplaceStore,
  createEamMarketplacePlatformAdapter,
};
