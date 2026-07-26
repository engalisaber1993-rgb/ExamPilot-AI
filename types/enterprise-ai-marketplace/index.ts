/**
 * Enterprise AI Marketplace — type barrel export.
 */

export {
  EamProductKind,
  EamSellerKind,
  EamPricingModel,
  EamListingStatus,
  EamModerationAction,
  EamLicenseStatus,
  EamWithdrawalStatus,
  EamCurrencyCode,
  EamSearchSortMode,
  EamEventType,
  EamMonetizationFeature,
} from "./enums";

export type {
  EamProductKind as EamProductKindValue,
  EamSellerKind as EamSellerKindValue,
  EamPricingModel as EamPricingModelValue,
  EamListingStatus as EamListingStatusValue,
  EamModerationAction as EamModerationActionValue,
  EamLicenseStatus as EamLicenseStatusValue,
  EamWithdrawalStatus as EamWithdrawalStatusValue,
  EamCurrencyCode as EamCurrencyCodeValue,
  EamSearchSortMode as EamSearchSortModeValue,
  EamEventType as EamEventTypeValue,
  EamMonetizationFeature as EamMonetizationFeatureValue,
} from "./enums";

export { EamErrorCode } from "./result";
export type { EamServiceResult, EamServiceError, EamErrorCode as EamErrorCodeType } from "./result";

export type {
  EntityId,
  IsoTimestamp,
  Money,
  AuditTimestamps,
  EnterpriseMetadata,
  ContentResourceRef,
  PaginationParams,
  PaginatedResult,
  SortDirection,
  BaseListQuery,
  LocalizedText,
  RevenueShareSplit,
} from "./common";

export { SortDirection as EamSortDirection } from "./common";

export type {
  EamSeller,
  EamAiScoreSnapshot,
  EamListingVersion,
  EamListing,
  EamWishlistEntry,
  EamCompareEntry,
  EamRecentlyViewed,
  EamLibraryEntry,
  EamEnterpriseLicense,
  EamContentAssignment,
  EamModerationRecord,
  EamCopyrightReport,
  EamAffiliateRecord,
  EamWithdrawal,
  EamCoupon,
  EamCreatorDashboard,
  EamSearchDocument,
  EamRecommendationCandidate,
  EamSearchResult,
  EamAdminRevenueDashboard,
  EamRevenueShareRecord,
} from "./models";

export type {
  SellerQuery,
  ListingQuery,
  SearchQuery,
  WishlistQuery,
  CompareQuery,
  LibraryQuery,
  RecentlyViewedQuery,
  LicenseQuery,
  AssignmentQuery,
  ModerationQuery,
  CopyrightQuery,
  WithdrawalQuery,
  RecommendationQuery,
  AnalyticsQuery,
  AdminDashboardQuery,
} from "./queries";

export type {
  IEamSellerRepository,
  IEamListingRepository,
  IEamListingVersionRepository,
  IEamAiScoreRepository,
  IEamWishlistRepository,
  IEamCompareRepository,
  IEamRecentlyViewedRepository,
  IEamLibraryRepository,
  IEamLicenseRepository,
  IEamAssignmentRepository,
  IEamModerationRepository,
  IEamCopyrightRepository,
  IEamAffiliateRepository,
  IEamWithdrawalRepository,
  IEamCouponRepository,
  IEamRevenueRepository,
  IEamSearchIndexRepository,
  IEamStore,
} from "./store";

export type {
  EamEventBase,
  EamListingCreatedEvent,
  EamListingPublishedEvent,
  EamAiScoresGeneratedEvent,
  EamModerationResolvedEvent,
  EamWithdrawalRequestedEvent,
  EamEvent,
  EamEventHandler,
  IEamEventBus,
} from "./events";

export type { IEamMarketplacePlatformAdapter, EamAdapterDependencies } from "./integration";

export type {
  IEamSellerService,
  IEamListingService,
  IEamListingVersionService,
  IEamAiRankingService,
  IEamSearchService,
  IEamRecommendationService,
  IEamWishlistService,
  IEamCompareService,
  IEamRecentlyViewedService,
  IEamLibraryService,
  IEamCreatorDashboardService,
  IEamEnterpriseService,
  IEamAdminService,
  IEamAiRankingEngine,
  IEamSearchEngine,
  IEamMonetizationEngine,
  IEnterpriseAiMarketplaceService,
  EnterpriseAiMarketplaceConfig,
  EnterpriseAiMarketplaceDependencies,
} from "./services";

export { DEFAULT_ENTERPRISE_AI_MARKETPLACE_CONFIG } from "./services";
