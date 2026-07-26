/**
 * Enterprise Marketplace Platform — service and engine interface contracts.
 */

import type { PaginatedResult } from "./common";
import type { MarketplaceAdapterDependencies } from "./integration";
import type {
  AiEnrichmentRequest,
  AiEnrichmentResult,
  AiMetadataSnapshot,
  CatalogListing,
  CreatorDashboard,
  CreatorProfile,
  DownloadRecord,
  FeaturedPlacement,
  MarketplaceBookmark,
  MarketplaceCategory,
  MarketplaceLicense,
  MarketplaceProduct,
  MarketplacePurchase,
  MarketplaceTag,
  ModerationQueueItem,
  OrganizationStore,
  ProductRatingSummary,
  ProductReview,
  ProductVersion,
  PublisherProfile,
  RecommendationCandidate,
  RevenueShareRecord,
  SalesAnalyticsSnapshot,
  SearchDocument,
  VerificationRequest,
  WishlistEntry,
} from "./models";
import type {
  AnalyticsQuery,
  BookmarkQuery,
  CatalogQuery,
  CategoryQuery,
  CreatorQuery,
  DownloadQuery,
  LicenseQuery,
  ModerationQuery,
  ProductQuery,
  PublisherQuery,
  PurchaseQuery,
  RecommendationQuery,
  ReviewQuery,
  RevenueQuery,
  SearchQuery,
  StoreQuery,
  TagQuery,
  VerificationQuery,
  WishlistQuery,
} from "./queries";
import type { MarketplaceServiceResult } from "./result";
import type { IMarketplaceStore } from "./store";
import type { IMarketplaceEventBus } from "./events";

/** Creator profile service. */
export interface ICreatorProfileService {
  create(input: Omit<CreatorProfile, "id" | "createdAt" | "updatedAt" | "totalProducts" | "averageRating" | "totalReviews" | "totalSales">): Promise<MarketplaceServiceResult<CreatorProfile>>;
  update(id: string, patch: Partial<CreatorProfile>): Promise<MarketplaceServiceResult<CreatorProfile>>;
  getById(id: string): Promise<MarketplaceServiceResult<CreatorProfile>>;
  getByUserId(userId: string): Promise<MarketplaceServiceResult<CreatorProfile | null>>;
  getBySlug(slug: string): Promise<MarketplaceServiceResult<CreatorProfile>>;
  list(query?: CreatorQuery): Promise<MarketplaceServiceResult<PaginatedResult<CreatorProfile>>>;
}

/** Publisher profile service. */
export interface IPublisherProfileService {
  create(input: Omit<PublisherProfile, "id" | "createdAt" | "updatedAt" | "totalProducts" | "averageRating" | "totalReviews" | "totalSales">): Promise<MarketplaceServiceResult<PublisherProfile>>;
  update(id: string, patch: Partial<PublisherProfile>): Promise<MarketplaceServiceResult<PublisherProfile>>;
  getById(id: string): Promise<MarketplaceServiceResult<PublisherProfile>>;
  getByOrganizationId(orgId: string): Promise<MarketplaceServiceResult<PublisherProfile | null>>;
  list(query?: PublisherQuery): Promise<MarketplaceServiceResult<PaginatedResult<PublisherProfile>>>;
}

/** Organization store service. */
export interface IOrganizationStoreService {
  create(input: Omit<OrganizationStore, "id" | "createdAt" | "updatedAt" | "productCount" | "followerCount">): Promise<MarketplaceServiceResult<OrganizationStore>>;
  update(id: string, patch: Partial<OrganizationStore>): Promise<MarketplaceServiceResult<OrganizationStore>>;
  getById(id: string): Promise<MarketplaceServiceResult<OrganizationStore>>;
  getBySlug(slug: string): Promise<MarketplaceServiceResult<OrganizationStore>>;
  list(query?: StoreQuery): Promise<MarketplaceServiceResult<PaginatedResult<OrganizationStore>>>;
  setFeaturedProducts(storeId: string, productIds: string[]): Promise<MarketplaceServiceResult<OrganizationStore>>;
}

/** Product service. */
export interface IProductService {
  create(input: Omit<MarketplaceProduct, "id" | "createdAt" | "updatedAt" | "averageRating" | "reviewCount" | "downloadCount" | "purchaseCount" | "wishlistCount" | "trendingScore">): Promise<MarketplaceServiceResult<MarketplaceProduct>>;
  update(id: string, patch: Partial<MarketplaceProduct>): Promise<MarketplaceServiceResult<MarketplaceProduct>>;
  getById(id: string): Promise<MarketplaceServiceResult<MarketplaceProduct>>;
  getBySlug(slug: string): Promise<MarketplaceServiceResult<MarketplaceProduct>>;
  list(query?: ProductQuery): Promise<MarketplaceServiceResult<PaginatedResult<MarketplaceProduct>>>;
  publish(id: string): Promise<MarketplaceServiceResult<MarketplaceProduct>>;
  archive(id: string): Promise<MarketplaceServiceResult<MarketplaceProduct>>;
}

/** Product versioning service. */
export interface IProductVersionService {
  create(input: Omit<ProductVersion, "id" | "createdAt" | "updatedAt">): Promise<MarketplaceServiceResult<ProductVersion>>;
  getById(id: string): Promise<MarketplaceServiceResult<ProductVersion>>;
  listByProduct(productId: string): Promise<MarketplaceServiceResult<ProductVersion[]>>;
  setCurrent(productId: string, versionId: string): Promise<MarketplaceServiceResult<ProductVersion>>;
}

/** Catalog discovery service. */
export interface ICatalogService {
  list(query?: CatalogQuery): Promise<MarketplaceServiceResult<CatalogListing>>;
  getFeatured(placementKey?: string): Promise<MarketplaceServiceResult<MarketplaceProduct[]>>;
  getTopRated(query?: CatalogQuery): Promise<MarketplaceServiceResult<CatalogListing>>;
  getTrending(query?: CatalogQuery): Promise<MarketplaceServiceResult<CatalogListing>>;
  getRecentlyPublished(query?: CatalogQuery): Promise<MarketplaceServiceResult<CatalogListing>>;
  setFeaturedPlacement(input: Omit<FeaturedPlacement, "id" | "createdAt" | "updatedAt">): Promise<MarketplaceServiceResult<FeaturedPlacement>>;
}

/** Category service. */
export interface ICategoryService {
  create(input: Omit<MarketplaceCategory, "id" | "createdAt" | "updatedAt" | "productCount">): Promise<MarketplaceServiceResult<MarketplaceCategory>>;
  update(id: string, patch: Partial<MarketplaceCategory>): Promise<MarketplaceServiceResult<MarketplaceCategory>>;
  getById(id: string): Promise<MarketplaceServiceResult<MarketplaceCategory>>;
  list(query?: CategoryQuery): Promise<MarketplaceServiceResult<PaginatedResult<MarketplaceCategory>>>;
}

/** Tag service. */
export interface ITagService {
  create(input: Omit<MarketplaceTag, "id" | "createdAt" | "updatedAt" | "usageCount">): Promise<MarketplaceServiceResult<MarketplaceTag>>;
  getOrCreate(name: string): Promise<MarketplaceServiceResult<MarketplaceTag>>;
  list(query?: TagQuery): Promise<MarketplaceServiceResult<PaginatedResult<MarketplaceTag>>>;
}

/** Review service. */
export interface IReviewService {
  submit(input: Omit<ProductReview, "id" | "createdAt" | "updatedAt" | "status" | "helpfulCount" | "reportedCount">): Promise<MarketplaceServiceResult<ProductReview>>;
  approve(reviewId: string, moderatorId: string): Promise<MarketplaceServiceResult<ProductReview>>;
  reject(reviewId: string, moderatorId: string): Promise<MarketplaceServiceResult<ProductReview>>;
  getById(id: string): Promise<MarketplaceServiceResult<ProductReview>>;
  list(query?: ReviewQuery): Promise<MarketplaceServiceResult<PaginatedResult<ProductReview>>>;
}

/** Rating service. */
export interface IRatingService {
  getSummary(productId: string): Promise<MarketplaceServiceResult<ProductRatingSummary>>;
  recalculate(productId: string): Promise<MarketplaceServiceResult<ProductRatingSummary>>;
}

/** Wishlist service. */
export interface IWishlistService {
  add(userId: string, productId: string): Promise<MarketplaceServiceResult<WishlistEntry>>;
  remove(userId: string, productId: string): Promise<MarketplaceServiceResult<void>>;
  list(query: WishlistQuery): Promise<MarketplaceServiceResult<PaginatedResult<WishlistEntry>>>;
  isWishlisted(userId: string, productId: string): Promise<MarketplaceServiceResult<boolean>>;
}

/** Bookmark service. */
export interface IBookmarkService {
  add(userId: string, productId: string, notes?: string): Promise<MarketplaceServiceResult<MarketplaceBookmark>>;
  remove(userId: string, productId: string): Promise<MarketplaceServiceResult<void>>;
  list(query: BookmarkQuery): Promise<MarketplaceServiceResult<PaginatedResult<MarketplaceBookmark>>>;
}

/** Download service. */
export interface IDownloadService {
  record(userId: string, productId: string, versionId?: string): Promise<MarketplaceServiceResult<DownloadRecord>>;
  list(query?: DownloadQuery): Promise<MarketplaceServiceResult<PaginatedResult<DownloadRecord>>>;
}

/** Purchase history service. */
export interface IPurchaseHistoryService {
  record(purchase: Omit<MarketplacePurchase, "id" | "createdAt" | "updatedAt">): Promise<MarketplaceServiceResult<MarketplacePurchase>>;
  getById(id: string): Promise<MarketplaceServiceResult<MarketplacePurchase>>;
  list(query?: PurchaseQuery): Promise<MarketplaceServiceResult<PaginatedResult<MarketplacePurchase>>>;
  hasPurchased(userId: string, productId: string): Promise<MarketplaceServiceResult<boolean>>;
}

/** Licensing service. */
export interface ILicensingService {
  issue(userId: string, productId: string, organizationId?: string): Promise<MarketplaceServiceResult<MarketplaceLicense>>;
  revoke(licenseId: string): Promise<MarketplaceServiceResult<MarketplaceLicense>>;
  validate(licenseKey: string): Promise<MarketplaceServiceResult<MarketplaceLicense>>;
  list(query?: LicenseQuery): Promise<MarketplaceServiceResult<PaginatedResult<MarketplaceLicense>>>;
}

/** Revenue sharing service. */
export interface IRevenueSharingService {
  distribute(purchaseId: string): Promise<MarketplaceServiceResult<RevenueShareRecord>>;
  list(query?: RevenueQuery): Promise<MarketplaceServiceResult<PaginatedResult<RevenueShareRecord>>>;
}

/** Sales analytics service. */
export interface ISalesAnalyticsService {
  getSnapshot(query: AnalyticsQuery): Promise<MarketplaceServiceResult<SalesAnalyticsSnapshot>>;
}

/** Creator dashboard service. */
export interface ICreatorDashboardService {
  getDashboard(sellerId: string): Promise<MarketplaceServiceResult<CreatorDashboard>>;
}

/** AI quality score service — contract only. */
export interface IAiQualityScoreService {
  requestEnrichment(request: AiEnrichmentRequest): Promise<MarketplaceServiceResult<AiEnrichmentResult>>;
  getSnapshot(productId: string): Promise<MarketplaceServiceResult<AiMetadataSnapshot | null>>;
  applySnapshot(productId: string, snapshot: AiMetadataSnapshot): Promise<MarketplaceServiceResult<MarketplaceProduct>>;
}

/** Moderation service. */
export interface IModerationService {
  enqueue(input: Omit<ModerationQueueItem, "id" | "createdAt" | "updatedAt" | "status">): Promise<MarketplaceServiceResult<ModerationQueueItem>>;
  assign(itemId: string, moderatorId: string): Promise<MarketplaceServiceResult<ModerationQueueItem>>;
  approve(itemId: string, moderatorId: string, notes?: string): Promise<MarketplaceServiceResult<ModerationQueueItem>>;
  reject(itemId: string, moderatorId: string, notes?: string): Promise<MarketplaceServiceResult<ModerationQueueItem>>;
  list(query?: ModerationQuery): Promise<MarketplaceServiceResult<PaginatedResult<ModerationQueueItem>>>;
}

/** Verification service. */
export interface IVerificationService {
  request(input: Omit<VerificationRequest, "id" | "createdAt" | "updatedAt" | "status">): Promise<MarketplaceServiceResult<VerificationRequest>>;
  approve(requestId: string, reviewerId: string): Promise<MarketplaceServiceResult<VerificationRequest>>;
  reject(requestId: string, reviewerId: string, notes?: string): Promise<MarketplaceServiceResult<VerificationRequest>>;
  list(query?: VerificationQuery): Promise<MarketplaceServiceResult<PaginatedResult<VerificationRequest>>>;
}

/** Search service. */
export interface ISearchService {
  search(query: SearchQuery): Promise<MarketplaceServiceResult<PaginatedResult<MarketplaceProduct>>>;
  reindex(productId: string): Promise<MarketplaceServiceResult<SearchDocument>>;
  removeFromIndex(productId: string): Promise<MarketplaceServiceResult<void>>;
}

/** Recommendation service. */
export interface IRecommendationService {
  getForUser(query: RecommendationQuery): Promise<MarketplaceServiceResult<RecommendationCandidate[]>>;
  getRelated(productId: string, limit?: number): Promise<MarketplaceServiceResult<RecommendationCandidate[]>>;
}

/** Store engine — storefront orchestration. */
export interface IStoreEngine {
  computeStoreMetrics(store: OrganizationStore): Promise<{ productCount: number; followerCount: number }>;
  validateStoreVisibility(store: OrganizationStore): MarketplaceServiceResult<void>;
  buildStoreCatalog(storeId: string, products: MarketplaceProduct[]): CatalogListing;
}

/** Product engine — lifecycle and versioning. */
export interface IProductEngine {
  validatePublish(product: MarketplaceProduct): MarketplaceServiceResult<void>;
  computeTrendingScore(product: MarketplaceProduct): number;
  buildSearchDocument(product: MarketplaceProduct): SearchDocument;
  mergeVersion(product: MarketplaceProduct, version: ProductVersion): MarketplaceProduct;
}

/** Review engine — rating aggregation. */
export interface IReviewEngine {
  computeRatingSummary(reviews: ProductReview[]): ProductRatingSummary;
  validateReview(review: Omit<ProductReview, "id" | "createdAt" | "updatedAt">): MarketplaceServiceResult<void>;
  canUserReview(userId: string, productId: string, existing: ProductReview | null): MarketplaceServiceResult<void>;
}

/** Recommendation engine — discovery scoring. */
export interface IRecommendationEngine {
  scoreCandidates(products: MarketplaceProduct[], context: RecommendationQuery): RecommendationCandidate[];
  rankByMode(products: MarketplaceProduct[], sortMode: import("./enums").CatalogSortMode): MarketplaceProduct[];
  computeRelatedScore(source: MarketplaceProduct, candidate: MarketplaceProduct): number;
}

/** Creator engine — seller profile orchestration. */
export interface ICreatorEngine {
  validateSellerType(sellerType: import("./enums").SellerType): MarketplaceServiceResult<void>;
  computeDashboardMetrics(profile: CreatorProfile | PublisherProfile, products: MarketplaceProduct[]): Partial<CreatorDashboard>;
  defaultRevenueShare(sellerType: import("./enums").SellerType): number;
}

/** Moderation engine — queue processing rules. */
export interface IModerationEngine {
  computePriority(entityType: ModerationQueueItem["entityType"], reason?: string): number;
  requiresModeration(product: MarketplaceProduct): boolean;
  canAutoApprove(review: ProductReview): boolean;
}

/** Search engine — indexing and ranking. */
export interface ISearchEngine {
  tokenize(query: string): string[];
  scoreDocument(doc: SearchDocument, tokens: string[]): number;
  filterDocuments(docs: SearchDocument[], query: SearchQuery): SearchDocument[];
}

/** Licensing engine — license lifecycle rules. */
export interface ILicensingEngine {
  generateLicenseKey(): string;
  resolveLicenseType(product: MarketplaceProduct): import("./enums").MarketplaceLicenseType;
  validateActivation(license: MarketplaceLicense): MarketplaceServiceResult<void>;
  computeSeatLimit(product: MarketplaceProduct): number;
}

/** Revenue sharing engine — payout computation. */
export interface IRevenueSharingEngine {
  computePlatformFee(gross: import("./common").Money, sellerSharePercentage: number): import("./common").Money;
  computeSplits(gross: import("./common").Money, sellerId: string, sellerSharePercentage: number): import("./common").RevenueShareSplit[];
  computeNet(gross: import("./common").Money, platformFee: import("./common").Money): import("./common").Money;
}

/** Top-level marketplace platform service. */
export interface IMarketplacePlatformService {
  creatorProfile: ICreatorProfileService;
  publisherProfile: IPublisherProfileService;
  organizationStore: IOrganizationStoreService;
  product: IProductService;
  productVersion: IProductVersionService;
  catalog: ICatalogService;
  category: ICategoryService;
  tag: ITagService;
  review: IReviewService;
  rating: IRatingService;
  wishlist: IWishlistService;
  bookmark: IBookmarkService;
  download: IDownloadService;
  purchaseHistory: IPurchaseHistoryService;
  licensing: ILicensingService;
  revenueSharing: IRevenueSharingService;
  salesAnalytics: ISalesAnalyticsService;
  creatorDashboard: ICreatorDashboardService;
  aiQualityScore: IAiQualityScoreService;
  moderation: IModerationService;
  verification: IVerificationService;
  search: ISearchService;
  recommendation: IRecommendationService;
  storeEngine: IStoreEngine;
  productEngine: IProductEngine;
  reviewEngine: IReviewEngine;
  recommendationEngine: IRecommendationEngine;
  creatorEngine: ICreatorEngine;
  moderationEngine: IModerationEngine;
  searchEngine: ISearchEngine;
  licensingEngine: ILicensingEngine;
  revenueSharingEngine: IRevenueSharingEngine;
}

export type MarketplacePlatformConfig = {
  defaultCurrency: import("./common").Money["currency"];
  platformFeePercentage: number;
  defaultRevenueSharePercentage: number;
  autoModerationEnabled: boolean;
  searchPageSize: number;
};

export const DEFAULT_MARKETPLACE_PLATFORM_CONFIG: MarketplacePlatformConfig = {
  defaultCurrency: "USD",
  platformFeePercentage: 15,
  defaultRevenueSharePercentage: 70,
  autoModerationEnabled: true,
  searchPageSize: 20,
};

export type MarketplacePlatformDependencies = MarketplaceAdapterDependencies & {
  store?: IMarketplaceStore;
  config?: Partial<MarketplacePlatformConfig>;
  eventBus?: IMarketplaceEventBus;
};

export type ProductFactoryInput = {
  title: string;
  slug: string;
  sellerId: string;
  sellerType: import("./enums").SellerType;
  productType: import("./enums").MarketplaceProductType;
  visibility: import("./enums").ProductVisibility;
  priceAmount: number;
  currency?: import("./common").Money["currency"];
};

export type CreatorFactoryInput = {
  userId: string;
  sellerType: import("./enums").SellerType;
  displayName: string;
  slug: string;
};
