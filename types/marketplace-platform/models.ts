/**
 * Enterprise Marketplace Platform — domain entity models.
 */

import type {
  AuditTimestamps,
  ContentResourceRef,
  EnterpriseMetadata,
  EntityId,
  IsoTimestamp,
  LocalizedText,
  Money,
  OrganizationRef,
  RevenueShareSplit,
} from "./common";
import type {
  AiEnrichmentType,
  CatalogSortMode,
  MarketplaceDifficultyLevel,
  MarketplaceLicenseType,
  MarketplaceProductType,
  ModerationStatus,
  ProductStatus,
  ProductVisibility,
  QualityScoreBand,
  ReviewStatus,
  SellerType,
  VerificationStatus,
} from "./enums";

/** Creator profile — individual content creators and instructors. */
export type CreatorProfile = {
  id: EntityId;
  userId: EntityId;
  sellerType: SellerType;
  displayName: string;
  slug: string;
  bio?: string;
  avatarUrl?: string;
  bannerUrl?: string;
  expertiseTags: string[];
  certificationIds: EntityId[];
  socialLinks?: Record<string, string>;
  verificationStatus: VerificationStatus;
  verifiedAt?: IsoTimestamp | null;
  totalProducts: number;
  averageRating: number;
  totalReviews: number;
  totalSales: number;
  revenueSharePercentage: number;
  isActive: boolean;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Publisher profile — organizations and official providers. */
export type PublisherProfile = {
  id: EntityId;
  organizationId: EntityId;
  sellerType: SellerType;
  name: string;
  slug: string;
  description?: string;
  logoUrl?: string;
  bannerUrl?: string;
  websiteUrl?: string;
  verificationStatus: VerificationStatus;
  verifiedAt?: IsoTimestamp | null;
  totalProducts: number;
  averageRating: number;
  totalReviews: number;
  totalSales: number;
  isOfficial: boolean;
  isActive: boolean;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Organization store — branded storefront for sellers. */
export type OrganizationStore = {
  id: EntityId;
  publisherId: EntityId;
  organizationRef: OrganizationRef;
  name: string;
  slug: string;
  description?: string;
  logoUrl?: string;
  bannerUrl?: string;
  featuredProductIds: EntityId[];
  categoryIds: EntityId[];
  tagIds: EntityId[];
  isPublic: boolean;
  isVerified: boolean;
  productCount: number;
  followerCount: number;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Product category. */
export type MarketplaceCategory = {
  id: EntityId;
  parentId?: EntityId | null;
  slug: string;
  name: string;
  description?: string;
  iconUrl?: string;
  sortOrder: number;
  productCount: number;
  isActive: boolean;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Product tag. */
export type MarketplaceTag = {
  id: EntityId;
  slug: string;
  name: string;
  usageCount: number;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** AI-assigned metadata snapshot — contract only, populated by adapter. */
export type AiMetadataSnapshot = {
  productId: EntityId;
  enrichmentTypes: AiEnrichmentType[];
  keywords: string[];
  suggestedCategoryIds: EntityId[];
  suggestedTags: string[];
  difficulty?: MarketplaceDifficultyLevel;
  qualityScore?: number;
  qualityBand?: QualityScoreBand;
  language?: string;
  translations?: LocalizedText[];
  generatedAt?: IsoTimestamp;
  metadata?: EnterpriseMetadata;
};

/** Product version record. */
export type ProductVersion = {
  id: EntityId;
  productId: EntityId;
  versionNumber: string;
  changelog?: string;
  contentRef: ContentResourceRef;
  aiMetadata?: AiMetadataSnapshot;
  publishedAt?: IsoTimestamp | null;
  isCurrent: boolean;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Marketplace learning product. */
export type MarketplaceProduct = {
  id: EntityId;
  slug: string;
  sellerId: EntityId;
  sellerType: SellerType;
  storeId?: EntityId | null;
  productType: MarketplaceProductType;
  status: ProductStatus;
  visibility: ProductVisibility;
  title: string;
  description?: string;
  shortDescription?: string;
  localizedContent: LocalizedText[];
  categoryIds: EntityId[];
  tagIds: EntityId[];
  certificationIds: EntityId[];
  topicIds: EntityId[];
  price: Money;
  compareAtPrice?: Money | null;
  isFeatured: boolean;
  isOfficial: boolean;
  isVerified: boolean;
  currentVersionId?: EntityId | null;
  contentRef?: ContentResourceRef | null;
  aiMetadata?: AiMetadataSnapshot;
  averageRating: number;
  reviewCount: number;
  downloadCount: number;
  purchaseCount: number;
  wishlistCount: number;
  trendingScore: number;
  qualityScore?: number;
  qualityBand?: QualityScoreBand;
  publishedAt?: IsoTimestamp | null;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Product review. */
export type ProductReview = {
  id: EntityId;
  productId: EntityId;
  userId: EntityId;
  rating: number;
  title?: string;
  body?: string;
  status: ReviewStatus;
  helpfulCount: number;
  reportedCount: number;
  moderatedBy?: EntityId | null;
  moderatedAt?: IsoTimestamp | null;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Aggregated product rating summary. */
export type ProductRatingSummary = {
  productId: EntityId;
  averageRating: number;
  totalReviews: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
  lastUpdatedAt: IsoTimestamp;
};

/** Wishlist entry. */
export type WishlistEntry = {
  id: EntityId;
  userId: EntityId;
  productId: EntityId;
  addedAt: IsoTimestamp;
};

/** Bookmark entry. */
export type MarketplaceBookmark = {
  id: EntityId;
  userId: EntityId;
  productId: EntityId;
  notes?: string;
  addedAt: IsoTimestamp;
};

/** Download record. */
export type DownloadRecord = {
  id: EntityId;
  userId: EntityId;
  productId: EntityId;
  versionId?: EntityId | null;
  licenseId?: EntityId | null;
  downloadedAt: IsoTimestamp;
  metadata?: EnterpriseMetadata;
};

/** Marketplace purchase record — links to billing platform. */
export type MarketplacePurchase = {
  id: EntityId;
  userId: EntityId;
  productId: EntityId;
  organizationId?: EntityId | null;
  billingPurchaseId?: EntityId | null;
  amount: Money;
  purchasedAt: IsoTimestamp;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Marketplace license grant. */
export type MarketplaceLicense = {
  id: EntityId;
  licenseKey: string;
  productId: EntityId;
  userId: EntityId;
  organizationId?: EntityId | null;
  licenseType: MarketplaceLicenseType;
  billingLicenseId?: EntityId | null;
  seatLimit: number;
  activatedSeats: number;
  expiresAt?: IsoTimestamp | null;
  isActive: boolean;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Revenue share payout record. */
export type RevenueShareRecord = {
  id: EntityId;
  productId: EntityId;
  purchaseId: EntityId;
  sellerId: EntityId;
  grossAmount: Money;
  platformFee: Money;
  netAmount: Money;
  splits: RevenueShareSplit[];
  distributedAt: IsoTimestamp;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Sales analytics snapshot for creators. */
export type SalesAnalyticsSnapshot = {
  sellerId: EntityId;
  periodStart: IsoTimestamp;
  periodEnd: IsoTimestamp;
  totalRevenue: Money;
  totalSales: number;
  totalDownloads: number;
  topProductIds: EntityId[];
  revenueByProduct: Record<EntityId, Money>;
  revenueByType: Partial<Record<MarketplaceProductType, Money>>;
  metadata?: EnterpriseMetadata;
};

/** Creator dashboard aggregate. */
export type CreatorDashboard = {
  sellerId: EntityId;
  sellerType: SellerType;
  totalProducts: number;
  publishedProducts: number;
  pendingModeration: number;
  totalRevenue: Money;
  totalSales: number;
  averageRating: number;
  totalReviews: number;
  recentPurchases: MarketplacePurchase[];
  topProducts: MarketplaceProduct[];
  analytics: SalesAnalyticsSnapshot;
};

/** Moderation queue item. */
export type ModerationQueueItem = {
  id: EntityId;
  entityType: "product" | "review" | "creator" | "publisher" | "store";
  entityId: EntityId;
  status: ModerationStatus;
  priority: number;
  reason?: string;
  assignedTo?: EntityId | null;
  submittedBy?: EntityId | null;
  resolvedBy?: EntityId | null;
  resolvedAt?: IsoTimestamp | null;
  resolutionNotes?: string;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Verification request. */
export type VerificationRequest = {
  id: EntityId;
  entityType: "creator" | "publisher" | "product" | "store";
  entityId: EntityId;
  requestedBy: EntityId;
  status: VerificationStatus;
  documents?: string[];
  reviewedBy?: EntityId | null;
  reviewedAt?: IsoTimestamp | null;
  notes?: string;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Search index document. */
export type SearchDocument = {
  productId: EntityId;
  title: string;
  description?: string;
  productType: MarketplaceProductType;
  sellerId: EntityId;
  categoryIds: EntityId[];
  tagIds: EntityId[];
  keywords: string[];
  visibility: ProductVisibility;
  status: ProductStatus;
  averageRating: number;
  trendingScore: number;
  publishedAt?: IsoTimestamp | null;
};

/** Recommendation candidate. */
export type RecommendationCandidate = {
  productId: EntityId;
  score: number;
  reason: string;
  sortMode: CatalogSortMode;
};

/** Catalog listing result. */
export type CatalogListing = {
  products: MarketplaceProduct[];
  sortMode: CatalogSortMode;
  total: number;
};

/** Featured product placement. */
export type FeaturedPlacement = {
  id: EntityId;
  productId: EntityId;
  placementKey: string;
  sortOrder: number;
  startsAt?: IsoTimestamp | null;
  endsAt?: IsoTimestamp | null;
  isActive: boolean;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** AI enrichment request — contract only. */
export type AiEnrichmentRequest = {
  productId: EntityId;
  enrichmentTypes: AiEnrichmentType[];
  contentRef?: ContentResourceRef;
  targetLocales?: string[];
  metadata?: EnterpriseMetadata;
};

/** AI enrichment result — contract only. */
export type AiEnrichmentResult = {
  productId: EntityId;
  snapshot: AiMetadataSnapshot;
  completedTypes: AiEnrichmentType[];
  failedTypes: AiEnrichmentType[];
};
