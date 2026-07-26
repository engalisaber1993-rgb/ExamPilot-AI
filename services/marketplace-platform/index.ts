/**
 * Enterprise Marketplace Platform — module barrel export.
 */

export {
  marketplacePlatformService,
  createMarketplacePlatformService,
  createMarketplaceEventBus,
  marketplaceEventBus,
  createInMemoryMarketplaceStore,
  prismaMarketplaceStore,
  createMarketplaceBillingAdapter,
  createMarketplaceWorkflowAdapter,
  createMarketplaceContentAdapter,
  createMarketplaceAiProcessingAdapter,
  createMarketplaceCertificationAdapter,
  type MarketplacePlatformDependencies,
} from "./marketplace-platform.service";

export { createCreatorProfileService } from "./services/creator-profile.service";
export { createPublisherProfileService } from "./services/publisher-profile.service";
export { createOrganizationStoreService } from "./services/organization-store.service";
export { createProductService } from "./services/product.service";
export { createProductVersionService } from "./services/product-version.service";
export { createCatalogService } from "./services/catalog.service";
export { createCategoryService } from "./services/category.service";
export { createTagService } from "./services/tag.service";
export { createReviewService } from "./services/review.service";
export { createRatingService } from "./services/rating.service";
export { createWishlistService } from "./services/wishlist.service";
export { createBookmarkService } from "./services/bookmark.service";
export { createDownloadService } from "./services/download.service";
export { createPurchaseHistoryService } from "./services/purchase-history.service";
export { createLicensingService } from "./services/licensing.service";
export { createRevenueSharingService } from "./services/revenue-sharing.service";
export { createSalesAnalyticsService } from "./services/sales-analytics.service";
export { createCreatorDashboardService } from "./services/creator-dashboard.service";
export { createAiQualityScoreService } from "./services/ai-quality-score.service";
export { createModerationService } from "./services/moderation.service";
export { createVerificationService } from "./services/verification.service";
export { createSearchService } from "./services/search.service";
export { createRecommendationService } from "./services/recommendation.service";

export { createStoreEngine } from "./engines/store.engine";
export { createProductEngine } from "./engines/product.engine";
export { createReviewEngine as createMarketplaceReviewEngine } from "./engines/review.engine";
export { createRecommendationEngine } from "./engines/recommendation.engine";
export { createCreatorEngine } from "./engines/creator.engine";
export { createModerationEngine } from "./engines/moderation.engine";
export { createSearchEngine } from "./engines/search.engine";
export { createLicensingEngine } from "./engines/licensing.engine";
export { createRevenueSharingEngine } from "./engines/revenue-sharing.engine";

export {
  createCreatorProfile,
  createPublisherProfile,
  createOrganizationStore,
  createMarketplaceProduct,
  createProductVersion,
  createCategory,
  createTag,
  createProductReview,
  createWishlistEntry,
  createBookmark,
  createDownloadRecord,
  createMarketplacePurchase,
  createMarketplaceLicense,
  createRevenueShareRecord,
  createModerationItem,
  createVerificationRequest,
  createFreeProduct,
  createEnterpriseLicenseProduct,
} from "./factory/marketplace.factory";

export {
  createServiceError,
  success,
  failure,
  generateEntityId,
  generateEventId,
  generateLicenseKey,
  nowIso,
  paginate,
  notFound,
  validationFailed,
  createMoney,
  zeroMoney,
  slugify,
  clampRating,
  computeAverageRating,
} from "./utils/marketplace.utils";

export {
  MarketplaceErrorCode,
  DEFAULT_MARKETPLACE_PLATFORM_CONFIG,
} from "@/types/marketplace-platform";
