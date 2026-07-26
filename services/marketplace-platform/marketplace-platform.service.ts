/**
 * Enterprise Marketplace Platform — top-level orchestrator service.
 * Dependency injection factory for all marketplace modules.
 */

import type {
  IMarketplacePlatformService,
  MarketplacePlatformDependencies,
} from "@/types/marketplace-platform";
import { DEFAULT_MARKETPLACE_PLATFORM_CONFIG } from "@/types/marketplace-platform";

import { createMarketplaceAiProcessingAdapter } from "./adapters/ai-processing.adapter";
import { createMarketplaceBillingAdapter } from "./adapters/billing.adapter";
import { createMarketplaceCertificationAdapter } from "./adapters/certification.adapter";
import { createMarketplaceContentAdapter } from "./adapters/content.adapter";
import { createMarketplaceWorkflowAdapter } from "./adapters/workflow.adapter";
import { createCreatorEngine } from "./engines/creator.engine";
import { createLicensingEngine } from "./engines/licensing.engine";
import { createModerationEngine } from "./engines/moderation.engine";
import { createProductEngine } from "./engines/product.engine";
import { createRecommendationEngine } from "./engines/recommendation.engine";
import { createRevenueSharingEngine } from "./engines/revenue-sharing.engine";
import { createReviewEngine } from "./engines/review.engine";
import { createSearchEngine } from "./engines/search.engine";
import { createStoreEngine } from "./engines/store.engine";
import { marketplaceEventBus, createMarketplaceEventBus } from "./events/marketplace-event-bus";
import { createAiQualityScoreService } from "./services/ai-quality-score.service";
import { createBookmarkService } from "./services/bookmark.service";
import { createCatalogService } from "./services/catalog.service";
import { createCategoryService } from "./services/category.service";
import { createCreatorDashboardService } from "./services/creator-dashboard.service";
import { createCreatorProfileService } from "./services/creator-profile.service";
import { createDownloadService } from "./services/download.service";
import { createLicensingService } from "./services/licensing.service";
import { createModerationService } from "./services/moderation.service";
import { createOrganizationStoreService } from "./services/organization-store.service";
import { createProductService } from "./services/product.service";
import { createProductVersionService } from "./services/product-version.service";
import { createPublisherProfileService } from "./services/publisher-profile.service";
import { createPurchaseHistoryService } from "./services/purchase-history.service";
import { createRatingService } from "./services/rating.service";
import { createRecommendationService } from "./services/recommendation.service";
import { createRevenueSharingService } from "./services/revenue-sharing.service";
import { createReviewService } from "./services/review.service";
import { createSalesAnalyticsService } from "./services/sales-analytics.service";
import { createSearchService } from "./services/search.service";
import { createTagService } from "./services/tag.service";
import { createVerificationService } from "./services/verification.service";
import { createWishlistService } from "./services/wishlist.service";
import { prismaMarketplaceStore } from "@/lib/repositories/default-stores";
import { createInMemoryMarketplaceStore } from "./store/in-memory-marketplace.store";

export type { MarketplacePlatformDependencies };

export function createMarketplacePlatformService(
  deps: MarketplacePlatformDependencies = {}
): IMarketplacePlatformService {
  const config = { ...DEFAULT_MARKETPLACE_PLATFORM_CONFIG, ...deps.config };
  const store = deps.store ?? prismaMarketplaceStore;
  const eventBus = deps.eventBus ?? marketplaceEventBus;

  const billingAdapter =
    deps.billingAdapter ?? createMarketplaceBillingAdapter(deps.billing);
  const contentAdapter = deps.contentAdapter ?? createMarketplaceContentAdapter();
  const aiProcessingAdapter =
    deps.aiProcessingAdapter ?? createMarketplaceAiProcessingAdapter();
  const certificationAdapter =
    deps.certificationAdapter ??
    createMarketplaceCertificationAdapter(deps.certificationService);
  const workflowAdapter =
    deps.workflowAdapter ?? createMarketplaceWorkflowAdapter(store);

  void workflowAdapter;
  void contentAdapter;
  void certificationAdapter;

  const storeEngine = createStoreEngine();
  const productEngine = createProductEngine();
  const reviewEngine = createReviewEngine();
  const recommendationEngine = createRecommendationEngine();
  const creatorEngine = createCreatorEngine();
  const moderationEngine = createModerationEngine();
  const searchEngine = createSearchEngine();
  const licensingEngine = createLicensingEngine();
  const revenueSharingEngine = createRevenueSharingEngine(config.platformFeePercentage);

  const creatorProfile = createCreatorProfileService(store, creatorEngine);
  const publisherProfile = createPublisherProfileService(store);
  const organizationStore = createOrganizationStoreService(store, storeEngine);

  const product = createProductService({
    store,
    productEngine,
    moderationEngine,
    eventBus,
  });

  const productVersion = createProductVersionService({
    store,
    productEngine,
    productService: product,
  });

  const catalog = createCatalogService({ store, recommendationEngine });
  const category = createCategoryService(store);
  const tag = createTagService(store);

  const review = createReviewService({
    store,
    reviewEngine,
    moderationEngine,
    eventBus,
  });

  const rating = createRatingService({
    store,
    reviewEngine,
    productService: product,
  });

  const wishlist = createWishlistService({ store, productService: product });
  const bookmark = createBookmarkService(store);
  const download = createDownloadService({ store, productService: product, eventBus });

  const purchaseHistory = createPurchaseHistoryService({
    store,
    billingAdapter,
  });

  const licensing = createLicensingService({
    store,
    licensingEngine,
    productService: product,
    billingAdapter,
    eventBus,
  });

  const revenueSharing = createRevenueSharingService({
    store,
    revenueSharingEngine,
    creatorEngine,
    eventBus,
  });

  const salesAnalytics = createSalesAnalyticsService(store);

  const creatorDashboard = createCreatorDashboardService({
    store,
    creatorEngine,
    salesAnalytics,
  });

  const aiQualityScore = createAiQualityScoreService({
    store,
    productService: product,
    aiProcessingAdapter,
  });

  const moderation = createModerationService({
    store,
    moderationEngine,
    eventBus,
  });

  const verification = createVerificationService({ store, eventBus });
  const search = createSearchService({ store, searchEngine, productEngine });
  const recommendation = createRecommendationService({ store, recommendationEngine });

  return {
    creatorProfile,
    publisherProfile,
    organizationStore,
    product,
    productVersion,
    catalog,
    category,
    tag,
    review,
    rating,
    wishlist,
    bookmark,
    download,
    purchaseHistory,
    licensing,
    revenueSharing,
    salesAnalytics,
    creatorDashboard,
    aiQualityScore,
    moderation,
    verification,
    search,
    recommendation,
    storeEngine,
    productEngine,
    reviewEngine,
    recommendationEngine,
    creatorEngine,
    moderationEngine,
    searchEngine,
    licensingEngine,
    revenueSharingEngine,
  };
}

export const marketplacePlatformService = createMarketplacePlatformService();

export {
  createMarketplaceEventBus,
  marketplaceEventBus,
  createInMemoryMarketplaceStore,
  prismaMarketplaceStore,
  createMarketplaceBillingAdapter,
  createMarketplaceWorkflowAdapter,
  createMarketplaceContentAdapter,
  createMarketplaceAiProcessingAdapter,
  createMarketplaceCertificationAdapter,
};
