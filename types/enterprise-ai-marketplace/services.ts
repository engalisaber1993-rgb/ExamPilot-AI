/**
 * Enterprise AI Marketplace — service and engine interface contracts.
 */

import type { PaginatedResult } from "./common";
import type { EamAdapterDependencies } from "./integration";
import type {
  EamAdminRevenueDashboard,
  EamAiScoreSnapshot,
  EamCompareEntry,
  EamContentAssignment,
  EamCopyrightReport,
  EamCreatorDashboard,
  EamEnterpriseLicense,
  EamLibraryEntry,
  EamListing,
  EamListingVersion,
  EamModerationRecord,
  EamRecommendationCandidate,
  EamRecentlyViewed,
  EamSearchResult,
  EamSeller,
  EamWishlistEntry,
  EamWithdrawal,
} from "./models";
import type {
  AdminDashboardQuery,
  AnalyticsQuery,
  AssignmentQuery,
  CompareQuery,
  CopyrightQuery,
  LibraryQuery,
  ListingQuery,
  ModerationQuery,
  RecommendationQuery,
  SearchQuery,
  SellerQuery,
  WishlistQuery,
  WithdrawalQuery,
} from "./queries";
import type { EamServiceResult } from "./result";
import type { IEamStore } from "./store";
import type { IEamEventBus } from "./events";

export interface IEamSellerService {
  create(input: Omit<EamSeller, "id" | "createdAt" | "updatedAt" | "followerCount" | "totalProducts" | "totalSales" | "totalRevenue" | "averageRating">): Promise<EamServiceResult<EamSeller>>;
  update(id: string, patch: Partial<EamSeller>): Promise<EamServiceResult<EamSeller>>;
  getById(id: string): Promise<EamServiceResult<EamSeller>>;
  getBySlug(slug: string): Promise<EamServiceResult<EamSeller>>;
  list(query?: SellerQuery): Promise<EamServiceResult<PaginatedResult<EamSeller>>>;
}

export interface IEamListingService {
  create(input: Omit<EamListing, "id" | "createdAt" | "updatedAt" | "averageRating" | "reviewCount" | "downloadCount" | "purchaseCount" | "wishlistCount">): Promise<EamServiceResult<EamListing>>;
  update(id: string, patch: Partial<EamListing>): Promise<EamServiceResult<EamListing>>;
  getById(id: string): Promise<EamServiceResult<EamListing>>;
  getBySlug(slug: string): Promise<EamServiceResult<EamListing>>;
  list(query?: ListingQuery): Promise<EamServiceResult<PaginatedResult<EamListing>>>;
  publish(id: string): Promise<EamServiceResult<EamListing>>;
  archive(id: string): Promise<EamServiceResult<EamListing>>;
}

export interface IEamListingVersionService {
  create(input: Omit<EamListingVersion, "id" | "createdAt" | "updatedAt">): Promise<EamServiceResult<EamListingVersion>>;
  listByListing(listingId: string): Promise<EamServiceResult<EamListingVersion[]>>;
  setCurrent(listingId: string, versionId: string): Promise<EamServiceResult<EamListingVersion>>;
}

export interface IEamAiRankingService {
  generateScores(listingId: string): Promise<EamServiceResult<EamAiScoreSnapshot>>;
  getLatestScores(listingId: string): Promise<EamServiceResult<EamAiScoreSnapshot | null>>;
  applyScores(listingId: string, snapshot: EamAiScoreSnapshot): Promise<EamServiceResult<EamListing>>;
}

export interface IEamSearchService {
  search(query: SearchQuery): Promise<EamServiceResult<EamSearchResult>>;
  reindex(listingId: string): Promise<EamServiceResult<void>>;
}

export interface IEamRecommendationService {
  getForUser(query: RecommendationQuery): Promise<EamServiceResult<EamRecommendationCandidate[]>>;
  getRelated(listingId: string, limit?: number): Promise<EamServiceResult<EamRecommendationCandidate[]>>;
  getContinueLearning(userId: string): Promise<EamServiceResult<EamLibraryEntry[]>>;
}

export interface IEamWishlistService {
  add(userId: string, listingId: string): Promise<EamServiceResult<EamWishlistEntry>>;
  remove(userId: string, listingId: string): Promise<EamServiceResult<void>>;
  list(query: WishlistQuery): Promise<EamServiceResult<PaginatedResult<EamWishlistEntry>>>;
}

export interface IEamCompareService {
  add(userId: string, listingId: string): Promise<EamServiceResult<EamCompareEntry>>;
  remove(userId: string, listingId: string): Promise<EamServiceResult<void>>;
  list(query: CompareQuery): Promise<EamServiceResult<EamListing[]>>;
}

export interface IEamRecentlyViewedService {
  record(userId: string, listingId: string): Promise<EamServiceResult<EamRecentlyViewed>>;
  list(userId: string, limit?: number): Promise<EamServiceResult<EamRecentlyViewed[]>>;
}

export interface IEamLibraryService {
  add(entry: Omit<EamLibraryEntry, "id">): Promise<EamServiceResult<EamLibraryEntry>>;
  updateProgress(userId: string, listingId: string, progressPct: number): Promise<EamServiceResult<EamLibraryEntry>>;
  list(query: LibraryQuery): Promise<EamServiceResult<PaginatedResult<EamLibraryEntry>>>;
}

export interface IEamCreatorDashboardService {
  getDashboard(sellerId: string): Promise<EamServiceResult<EamCreatorDashboard>>;
  requestWithdrawal(sellerId: string, amountCents: number): Promise<EamServiceResult<EamWithdrawal>>;
  listWithdrawals(query: WithdrawalQuery): Promise<EamServiceResult<PaginatedResult<EamWithdrawal>>>;
}

export interface IEamEnterpriseService {
  purchaseLicense(organizationId: string, listingId: string, purchasedBy: string, seatLimit: number): Promise<EamServiceResult<EamEnterpriseLicense>>;
  assignContent(licenseId: string, userId: string, assignedBy: string): Promise<EamServiceResult<EamContentAssignment>>;
  trackCompletion(assignmentId: string, completionPct: number): Promise<EamServiceResult<EamContentAssignment>>;
  listAssignments(query: AssignmentQuery): Promise<EamServiceResult<PaginatedResult<EamContentAssignment>>>;
  getOrgAnalytics(organizationId: string): Promise<EamServiceResult<Record<string, unknown>>>;
}

export interface IEamAdminService {
  approveListing(listingId: string, moderatorId: string): Promise<EamServiceResult<EamListing>>;
  rejectListing(listingId: string, moderatorId: string, reason: string): Promise<EamServiceResult<EamListing>>;
  featureListing(listingId: string, moderatorId: string): Promise<EamServiceResult<EamListing>>;
  listPendingModeration(query?: ModerationQuery): Promise<EamServiceResult<PaginatedResult<EamListing>>>;
  reportCopyright(input: Omit<EamCopyrightReport, "id" | "createdAt" | "updatedAt" | "status">): Promise<EamServiceResult<EamCopyrightReport>>;
  listCopyrightReports(query?: CopyrightQuery): Promise<EamServiceResult<PaginatedResult<EamCopyrightReport>>>;
  getRevenueDashboard(query?: AdminDashboardQuery): Promise<EamServiceResult<EamAdminRevenueDashboard>>;
  recordModeration(record: Omit<EamModerationRecord, "id" | "createdAt">): Promise<EamServiceResult<EamModerationRecord>>;
}

export interface IEamAiRankingEngine {
  computeQualityScore(listing: EamListing): number;
  computeDifficultyScore(listing: EamListing): number;
  computeReadabilityScore(listing: EamListing): number;
  computeCoverageScore(listing: EamListing): number;
  computePopularityScore(listing: EamListing): number;
  computeSuccessScore(listing: EamListing): number;
  generateTags(listing: EamListing): string[];
  generateKeywords(listing: EamListing): string[];
  generateSummary(listing: EamListing): string;
  generateDescription(listing: EamListing): string;
  generatePreview(listing: EamListing): string;
  recommendAudience(listing: EamListing): string[];
  buildSnapshot(listing: EamListing): Omit<EamAiScoreSnapshot, "id" | "listingId" | "generatedAt">;
}

export interface IEamSearchEngine {
  tokenize(query: string): string[];
  scoreDocument(doc: import("./models").EamSearchDocument, tokens: string[]): number;
  rankListings(listings: EamListing[], sortMode: import("./enums").EamSearchSortMode): EamListing[];
  buildFacets(listings: EamListing[]): Record<string, Record<string, number>>;
}

export interface IEamMonetizationEngine {
  computePlatformFee(amountCents: number, feePct: number): number;
  computeRevenueShare(amountCents: number, sellerSharePct: number): { platform: number; seller: number };
  validateCoupon(code: string, listingId: string, amountCents: number): EamServiceResult<{ discountCents: number }>;
}

export interface IEnterpriseAiMarketplaceService {
  seller: IEamSellerService;
  listing: IEamListingService;
  listingVersion: IEamListingVersionService;
  aiRanking: IEamAiRankingService;
  search: IEamSearchService;
  recommendation: IEamRecommendationService;
  wishlist: IEamWishlistService;
  compare: IEamCompareService;
  recentlyViewed: IEamRecentlyViewedService;
  library: IEamLibraryService;
  creatorDashboard: IEamCreatorDashboardService;
  enterprise: IEamEnterpriseService;
  admin: IEamAdminService;
  aiRankingEngine: IEamAiRankingEngine;
  searchEngine: IEamSearchEngine;
  monetizationEngine: IEamMonetizationEngine;
}

export type EnterpriseAiMarketplaceConfig = {
  defaultCurrency: import("./common").Money["currency"];
  platformFeePercentage: number;
  defaultRevenueSharePercentage: number;
  compareMaxItems: number;
  searchPageSize: number;
};

export const DEFAULT_ENTERPRISE_AI_MARKETPLACE_CONFIG: EnterpriseAiMarketplaceConfig = {
  defaultCurrency: "USD",
  platformFeePercentage: 15,
  defaultRevenueSharePercentage: 70,
  compareMaxItems: 4,
  searchPageSize: 20,
};

export type EnterpriseAiMarketplaceDependencies = EamAdapterDependencies & {
  store?: IEamStore;
  config?: Partial<EnterpriseAiMarketplaceConfig>;
  eventBus?: IEamEventBus;
};
