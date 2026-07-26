/**
 * Enterprise Marketplace Platform — query and filter types.
 */

import type { BaseListQuery } from "./common";
import type {
  CatalogSortMode,
  MarketplaceProductType,
  ModerationStatus,
  ProductStatus,
  ProductVisibility,
  ReviewStatus,
  SellerType,
  VerificationStatus,
} from "./enums";

export type CreatorQuery = BaseListQuery & {
  sellerType?: SellerType;
  verificationStatus?: VerificationStatus;
  userId?: string;
  search?: string;
  isActive?: boolean;
};

export type PublisherQuery = BaseListQuery & {
  sellerType?: SellerType;
  organizationId?: string;
  verificationStatus?: VerificationStatus;
  isOfficial?: boolean;
  search?: string;
};

export type StoreQuery = BaseListQuery & {
  publisherId?: string;
  organizationId?: string;
  isPublic?: boolean;
  isVerified?: boolean;
  search?: string;
};

export type ProductQuery = BaseListQuery & {
  sellerId?: string;
  storeId?: string;
  productType?: MarketplaceProductType;
  status?: ProductStatus;
  visibility?: ProductVisibility;
  categoryId?: string;
  tagId?: string;
  certificationId?: string;
  topicId?: string;
  isFeatured?: boolean;
  isOfficial?: boolean;
  isVerified?: boolean;
  minRating?: number;
  search?: string;
};

export type CatalogQuery = BaseListQuery & {
  sortMode?: CatalogSortMode;
  categoryId?: string;
  tagId?: string;
  certificationId?: string;
  productType?: MarketplaceProductType;
  visibility?: ProductVisibility;
  userId?: string;
};

export type CategoryQuery = BaseListQuery & {
  parentId?: string | null;
  isActive?: boolean;
  search?: string;
};

export type TagQuery = BaseListQuery & {
  search?: string;
  minUsage?: number;
};

export type ReviewQuery = BaseListQuery & {
  productId?: string;
  userId?: string;
  status?: ReviewStatus;
  minRating?: number;
  maxRating?: number;
};

export type WishlistQuery = BaseListQuery & {
  userId: string;
};

export type BookmarkQuery = BaseListQuery & {
  userId: string;
  productId?: string;
};

export type DownloadQuery = BaseListQuery & {
  userId?: string;
  productId?: string;
};

export type PurchaseQuery = BaseListQuery & {
  userId?: string;
  productId?: string;
  organizationId?: string;
};

export type LicenseQuery = BaseListQuery & {
  userId?: string;
  productId?: string;
  organizationId?: string;
  isActive?: boolean;
};

export type RevenueQuery = BaseListQuery & {
  sellerId?: string;
  productId?: string;
  periodStart?: string;
  periodEnd?: string;
};

export type AnalyticsQuery = {
  sellerId: string;
  periodStart?: string;
  periodEnd?: string;
};

export type ModerationQuery = BaseListQuery & {
  status?: ModerationStatus;
  entityType?: ModerationEntityType;
  assignedTo?: string;
};

export type VerificationQuery = BaseListQuery & {
  status?: VerificationStatus;
  entityType?: VerificationEntityType;
};

export type SearchQuery = BaseListQuery & {
  query: string;
  productType?: MarketplaceProductType;
  categoryId?: string;
  tagId?: string;
  visibility?: ProductVisibility;
  minRating?: number;
};

export type RecommendationQuery = BaseListQuery & {
  userId?: string;
  certificationId?: string;
  topicIds?: string[];
  excludeProductIds?: string[];
};

export type ModerationEntityType = "product" | "review" | "creator" | "publisher" | "store";
export type VerificationEntityType = "creator" | "publisher" | "product" | "store";
