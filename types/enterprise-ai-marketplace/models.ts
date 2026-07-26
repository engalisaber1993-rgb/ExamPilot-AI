/**
 * Enterprise AI Marketplace — domain entity models.
 */

import type {
  AuditTimestamps,
  ContentResourceRef,
  EnterpriseMetadata,
  EntityId,
  IsoTimestamp,
  LocalizedText,
  Money,
  RevenueShareSplit,
} from "./common";
import type {
  EamLicenseStatus,
  EamListingStatus,
  EamModerationAction,
  EamPricingModel,
  EamProductKind,
  EamSearchSortMode,
  EamSellerKind,
  EamWithdrawalStatus,
} from "./enums";

/** Seller profile. */
export type EamSeller = {
  id: EntityId;
  userId?: EntityId | null;
  organizationId?: EntityId | null;
  sellerKind: EamSellerKind;
  displayName: string;
  slug: string;
  bio?: string;
  avatarUrl?: string;
  bannerUrl?: string;
  isVerified: boolean;
  isActive: boolean;
  followerCount: number;
  totalProducts: number;
  totalSales: number;
  totalRevenue: Money;
  averageRating: number;
  revenueSharePct: number;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** AI score snapshot for a listing. */
export type EamAiScoreSnapshot = {
  id: EntityId;
  listingId: EntityId;
  qualityScore: number;
  difficultyScore: number;
  readabilityScore: number;
  coverageScore: number;
  popularityScore: number;
  successScore: number;
  recommendedAudience: string[];
  aiTags: string[];
  aiKeywords: string[];
  aiSummary?: string;
  aiDescription?: string;
  aiPreview?: string;
  generatedAt: IsoTimestamp;
  metadata?: EnterpriseMetadata;
};

/** Listing version. */
export type EamListingVersion = {
  id: EntityId;
  listingId: EntityId;
  versionNumber: string;
  changelog?: string;
  contentRef?: ContentResourceRef | null;
  isCurrent: boolean;
  publishedAt?: IsoTimestamp | null;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Marketplace listing — versioned, AI-ranked product. */
export type EamListing = {
  id: EntityId;
  sellerId: EntityId;
  productKind: EamProductKind;
  pricingModel: EamPricingModel;
  status: EamListingStatus;
  slug: string;
  title: string;
  description?: string;
  shortDescription?: string;
  localizedContent?: LocalizedText[];
  price: Money;
  compareAtPrice?: Money | null;
  rentalDays?: number | null;
  isFeatured: boolean;
  isOfficial: boolean;
  currentVersionId?: EntityId | null;
  certificationIds: EntityId[];
  categoryIds: EntityId[];
  tagIds: EntityId[];
  qualityScore?: number;
  difficultyScore?: number;
  readabilityScore?: number;
  coverageScore?: number;
  popularityScore?: number;
  successScore?: number;
  averageRating: number;
  reviewCount: number;
  downloadCount: number;
  purchaseCount: number;
  wishlistCount: number;
  aiSummary?: string;
  aiDescription?: string;
  aiPreview?: string;
  aiTags: string[];
  aiKeywords: string[];
  recommendedAudience: string[];
  publishedAt?: IsoTimestamp | null;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Wishlist entry. */
export type EamWishlistEntry = {
  id: EntityId;
  userId: EntityId;
  listingId: EntityId;
  addedAt: IsoTimestamp;
};

/** Compare list entry. */
export type EamCompareEntry = {
  id: EntityId;
  userId: EntityId;
  listingId: EntityId;
  addedAt: IsoTimestamp;
};

/** Recently viewed entry. */
export type EamRecentlyViewed = {
  id: EntityId;
  userId: EntityId;
  listingId: EntityId;
  viewedAt: IsoTimestamp;
};

/** User library entry (purchased / licensed content). */
export type EamLibraryEntry = {
  id: EntityId;
  userId: EntityId;
  listingId: EntityId;
  purchaseId?: EntityId | null;
  licenseId?: EntityId | null;
  progressPct: number;
  lastAccessAt?: IsoTimestamp | null;
  acquiredAt: IsoTimestamp;
  metadata?: EnterpriseMetadata;
};

/** Enterprise license grant. */
export type EamEnterpriseLicense = {
  id: EntityId;
  organizationId: EntityId;
  listingId: EntityId;
  licenseKey: string;
  status: EamLicenseStatus;
  seatLimit: number;
  activatedSeats: number;
  purchasedBy: EntityId;
  expiresAt?: IsoTimestamp | null;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Content assignment under enterprise license. */
export type EamContentAssignment = {
  id: EntityId;
  licenseId: EntityId;
  userId: EntityId;
  assignedBy: EntityId;
  completionPct: number;
  completedAt?: IsoTimestamp | null;
  assignedAt: IsoTimestamp;
  metadata?: EnterpriseMetadata;
};

/** Moderation record. */
export type EamModerationRecord = {
  id: EntityId;
  listingId: EntityId;
  action: EamModerationAction;
  moderatorId: EntityId;
  reason?: string;
  notes?: string;
  metadata?: EnterpriseMetadata;
  createdAt: IsoTimestamp;
};

/** Copyright report. */
export type EamCopyrightReport = {
  id: EntityId;
  listingId: EntityId;
  reporterId: EntityId;
  description: string;
  evidence: string[];
  status: "pending" | "reviewing" | "resolved" | "dismissed";
  resolvedBy?: EntityId | null;
  resolvedAt?: IsoTimestamp | null;
  metadata?: EnterpriseMetadata;
  createdAt: IsoTimestamp;
  updatedAt: IsoTimestamp;
};

/** Affiliate tracking record. */
export type EamAffiliateRecord = {
  id: EntityId;
  affiliateId: EntityId;
  listingId: EntityId;
  referralCode: string;
  clickCount: number;
  conversionCount: number;
  commission: Money;
  metadata?: EnterpriseMetadata;
  createdAt: IsoTimestamp;
  updatedAt: IsoTimestamp;
};

/** Creator withdrawal request. */
export type EamWithdrawal = {
  id: EntityId;
  sellerId: EntityId;
  amount: Money;
  status: EamWithdrawalStatus;
  method?: string;
  reference?: string;
  processedAt?: IsoTimestamp | null;
  metadata?: EnterpriseMetadata;
  createdAt: IsoTimestamp;
  updatedAt: IsoTimestamp;
};

/** Marketplace coupon. */
export type EamCoupon = {
  id: EntityId;
  code: string;
  discountType: "percentage" | "fixed_amount";
  discountValue: number;
  currency?: string;
  maxRedemptions?: number | null;
  redemptionCount: number;
  validFrom?: IsoTimestamp | null;
  validUntil?: IsoTimestamp | null;
  listingIds: EntityId[];
  sellerId?: EntityId | null;
  isActive: boolean;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Creator dashboard aggregate. */
export type EamCreatorDashboard = {
  sellerId: EntityId;
  sellerKind: EamSellerKind;
  revenue: Money;
  sales: number;
  downloads: number;
  followers: number;
  averageRating: number;
  reviewCount: number;
  products: number;
  publishedProducts: number;
  pendingModeration: number;
  conversionRate: number;
  refunds: number;
  pendingWithdrawals: Money;
  topListings: EamListing[];
  recentSales: number;
};

/** Search result document. */
export type EamSearchDocument = {
  listingId: EntityId;
  title: string;
  description?: string;
  productKind: EamProductKind;
  sellerId: EntityId;
  categoryIds: EntityId[];
  tagIds: EntityId[];
  keywords: string[];
  aiTags: string[];
  status: EamListingStatus;
  qualityScore?: number;
  popularityScore?: number;
  successScore?: number;
  averageRating: number;
  priceCents: number;
  publishedAt?: IsoTimestamp | null;
};

/** Recommendation candidate. */
export type EamRecommendationCandidate = {
  listingId: EntityId;
  score: number;
  reason: string;
  sortMode: EamSearchSortMode;
};

/** Search listing result. */
export type EamSearchResult = {
  listings: EamListing[];
  sortMode: EamSearchSortMode;
  total: number;
  facets?: Record<string, Record<string, number>>;
};

/** Admin revenue dashboard snapshot. */
export type EamAdminRevenueDashboard = {
  totalRevenue: Money;
  totalSales: number;
  totalListings: number;
  publishedListings: number;
  pendingModeration: number;
  fraudFlags: number;
  copyrightReports: number;
  topSellers: EamSeller[];
  revenueByProductKind: Partial<Record<EamProductKind, Money>>;
  revenueByPricingModel: Partial<Record<EamPricingModel, Money>>;
};

/** Revenue share record. */
export type EamRevenueShareRecord = {
  id: EntityId;
  listingId: EntityId;
  sellerId: EntityId;
  grossAmount: Money;
  platformFee: Money;
  netAmount: Money;
  splits: RevenueShareSplit[];
  distributedAt: IsoTimestamp;
  metadata?: EnterpriseMetadata;
};
