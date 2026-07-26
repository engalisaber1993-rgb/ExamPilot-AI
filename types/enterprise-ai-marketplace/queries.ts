/**
 * Enterprise AI Marketplace — query types.
 */

import type { BaseListQuery } from "./common";
import type {
  EamListingStatus,
  EamPricingModel,
  EamProductKind,
  EamSearchSortMode,
  EamSellerKind,
} from "./enums";

export type SellerQuery = BaseListQuery & {
  sellerKind?: EamSellerKind;
  isVerified?: boolean;
  isActive?: boolean;
  search?: string;
};

export type ListingQuery = BaseListQuery & {
  sellerId?: string;
  productKind?: EamProductKind;
  productKinds?: EamProductKind[];
  pricingModel?: EamPricingModel;
  status?: EamListingStatus;
  statuses?: EamListingStatus[];
  isFeatured?: boolean;
  isOfficial?: boolean;
  certificationId?: string;
  categoryId?: string;
  tagId?: string;
  minQualityScore?: number;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
};

export type SearchQuery = BaseListQuery & {
  q?: string;
  productKinds?: EamProductKind[];
  pricingModels?: EamPricingModel[];
  sellerKinds?: EamSellerKind[];
  certificationIds?: string[];
  categoryIds?: string[];
  tagIds?: string[];
  minQualityScore?: number;
  minDifficultyScore?: number;
  maxDifficultyScore?: number;
  minPrice?: number;
  maxPrice?: number;
  sortMode?: EamSearchSortMode;
  isFeatured?: boolean;
  isOfficial?: boolean;
};

export type WishlistQuery = BaseListQuery & {
  userId: string;
};

export type CompareQuery = {
  userId: string;
};

export type LibraryQuery = BaseListQuery & {
  userId: string;
  inProgress?: boolean;
};

export type RecentlyViewedQuery = BaseListQuery & {
  userId: string;
};

export type LicenseQuery = BaseListQuery & {
  organizationId?: string;
  listingId?: string;
  status?: string;
};

export type AssignmentQuery = BaseListQuery & {
  licenseId?: string;
  userId?: string;
};

export type ModerationQuery = BaseListQuery & {
  status?: EamListingStatus;
  sellerId?: string;
};

export type CopyrightQuery = BaseListQuery & {
  status?: string;
  listingId?: string;
};

export type WithdrawalQuery = BaseListQuery & {
  sellerId?: string;
  status?: string;
};

export type RecommendationQuery = {
  userId?: string;
  certificationIds?: string[];
  productKinds?: EamProductKind[];
  limit?: number;
  excludeListingIds?: string[];
};

export type AnalyticsQuery = {
  sellerId: string;
  periodStart?: string;
  periodEnd?: string;
};

export type AdminDashboardQuery = {
  periodStart?: string;
  periodEnd?: string;
};
