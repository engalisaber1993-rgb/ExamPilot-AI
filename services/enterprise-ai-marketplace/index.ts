/**
 * Enterprise AI Marketplace — module barrel export.
 */

export {
  enterpriseAiMarketplaceService,
  createEnterpriseAiMarketplaceService,
  createEamEventBus,
  eamEventBus,
  prismaEnterpriseAiMarketplaceStore,
  createEamMarketplacePlatformAdapter,
  type EnterpriseAiMarketplaceDependencies,
} from "./enterprise-ai-marketplace.service";

export { createEamSellerService } from "./services/seller.service";
export { createEamListingService } from "./services/listing.service";
export { createEamListingVersionService } from "./services/listing-version.service";
export { createEamAiRankingService } from "./services/ai-ranking.service";
export { createEamSearchService } from "./services/search.service";
export {
  createEamWishlistService,
  createEamCompareService,
  createEamRecentlyViewedService,
  createEamLibraryService,
  createEamRecommendationService,
} from "./services/buyer.service";
export { createEamCreatorDashboardService } from "./services/creator-dashboard.service";
export { createEamEnterpriseService } from "./services/enterprise.service";
export { createEamAdminService } from "./services/admin.service";

export { createEamAiRankingEngine } from "./engines/ai-ranking.engine";
export { createEamSearchEngine } from "./engines/search.engine";
export { createEamMonetizationEngine } from "./engines/monetization.engine";

export {
  eamSuccess,
  eamFailure,
  eamNotFound,
  eamValidation,
  generateEamId,
  generateLicenseKey,
  nowIso,
  paginateEam,
  createMoney,
  zeroMoney,
  slugify,
  clampScore,
} from "./utils/eam.utils";

export { DEFAULT_ENTERPRISE_AI_MARKETPLACE_CONFIG, EamErrorCode } from "@/types/enterprise-ai-marketplace";
