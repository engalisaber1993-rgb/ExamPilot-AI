/**
 * Enterprise Marketplace Platform — entity factory.
 */

import type {
  CreatorFactoryInput,
  CreatorProfile,
  DownloadRecord,
  MarketplaceBookmark,
  MarketplaceCategory,
  MarketplaceLicense,
  MarketplaceProduct,
  MarketplacePurchase,
  MarketplaceTag,
  ModerationQueueItem,
  OrganizationStore,
  ProductFactoryInput,
  ProductReview,
  ProductVersion,
  PublisherProfile,
  RevenueShareRecord,
  VerificationRequest,
  WishlistEntry,
} from "@/types/marketplace-platform";
import {
  MarketplaceCurrencyCode,
  MarketplaceLicenseType,
  ModerationStatus,
  ProductStatus,
  ProductVisibility,
  ReviewStatus,
  VerificationStatus,
} from "@/types/marketplace-platform";

import {
  createMoney,
  generateEntityId,
  generateLicenseKey,
  nowIso,
  zeroMoney,
} from "../utils/marketplace.utils";

export function createCreatorProfile(
  input: CreatorFactoryInput & Partial<Omit<CreatorProfile, "id" | "createdAt" | "updatedAt">>
): CreatorProfile {
  const now = nowIso();
  return {
    userId: input.userId,
    sellerType: input.sellerType,
    displayName: input.displayName,
    slug: input.slug,
    expertiseTags: input.expertiseTags ?? [],
    certificationIds: input.certificationIds ?? [],
    verificationStatus: VerificationStatus.PENDING,
    totalProducts: 0,
    averageRating: 0,
    totalReviews: 0,
    totalSales: 0,
    revenueSharePercentage: input.revenueSharePercentage ?? 70,
    isActive: true,
    bio: input.bio,
    avatarUrl: input.avatarUrl,
    bannerUrl: input.bannerUrl,
    socialLinks: input.socialLinks,
    metadata: input.metadata,
    id: generateEntityId(),
    createdAt: now,
    updatedAt: now,
  };
}

export function createPublisherProfile(
  input: Omit<PublisherProfile, "id" | "createdAt" | "updatedAt" | "totalProducts" | "averageRating" | "totalReviews" | "totalSales">
): PublisherProfile {
  const now = nowIso();
  return {
    ...input,
    totalProducts: 0,
    averageRating: 0,
    totalReviews: 0,
    totalSales: 0,
    id: generateEntityId(),
    createdAt: now,
    updatedAt: now,
  };
}

export function createOrganizationStore(
  input: Omit<OrganizationStore, "id" | "createdAt" | "updatedAt" | "productCount" | "followerCount">
): OrganizationStore {
  const now = nowIso();
  return {
    ...input,
    productCount: 0,
    followerCount: 0,
    id: generateEntityId(),
    createdAt: now,
    updatedAt: now,
  };
}

export function createMarketplaceProduct(input: ProductFactoryInput): MarketplaceProduct {
  const now = nowIso();
  return {
    slug: input.slug,
    sellerId: input.sellerId,
    sellerType: input.sellerType,
    productType: input.productType,
    visibility: input.visibility,
    title: input.title,
    status: ProductStatus.DRAFT,
    localizedContent: [],
    categoryIds: [],
    tagIds: [],
    certificationIds: [],
    topicIds: [],
    price: createMoney(input.priceAmount, input.currency ?? MarketplaceCurrencyCode.USD),
    isFeatured: false,
    isOfficial: false,
    isVerified: false,
    averageRating: 0,
    reviewCount: 0,
    downloadCount: 0,
    purchaseCount: 0,
    wishlistCount: 0,
    trendingScore: 0,
    id: generateEntityId(),
    createdAt: now,
    updatedAt: now,
  };
}

export function createProductVersion(
  input: Omit<ProductVersion, "id" | "createdAt" | "updatedAt">
): ProductVersion {
  const now = nowIso();
  return { ...input, id: generateEntityId(), createdAt: now, updatedAt: now };
}

export function createCategory(
  input: Omit<MarketplaceCategory, "id" | "createdAt" | "updatedAt" | "productCount">
): MarketplaceCategory {
  const now = nowIso();
  return { ...input, productCount: 0, id: generateEntityId(), createdAt: now, updatedAt: now };
}

export function createTag(
  input: Omit<MarketplaceTag, "id" | "createdAt" | "updatedAt" | "usageCount">
): MarketplaceTag {
  const now = nowIso();
  return { ...input, usageCount: 0, id: generateEntityId(), createdAt: now, updatedAt: now };
}

export function createProductReview(
  input: Omit<ProductReview, "id" | "createdAt" | "updatedAt" | "status" | "helpfulCount" | "reportedCount">
): ProductReview {
  const now = nowIso();
  return {
    ...input,
    status: ReviewStatus.PENDING,
    helpfulCount: 0,
    reportedCount: 0,
    id: generateEntityId(),
    createdAt: now,
    updatedAt: now,
  };
}

export function createWishlistEntry(userId: string, productId: string): WishlistEntry {
  return {
    id: generateEntityId(),
    userId,
    productId,
    addedAt: nowIso(),
  };
}

export function createBookmark(userId: string, productId: string, notes?: string): MarketplaceBookmark {
  return {
    id: generateEntityId(),
    userId,
    productId,
    notes,
    addedAt: nowIso(),
  };
}

export function createDownloadRecord(
  userId: string,
  productId: string,
  versionId?: string,
  licenseId?: string
): DownloadRecord {
  return {
    id: generateEntityId(),
    userId,
    productId,
    versionId,
    licenseId,
    downloadedAt: nowIso(),
  };
}

export function createMarketplacePurchase(
  input: Omit<MarketplacePurchase, "id" | "createdAt" | "updatedAt">
): MarketplacePurchase {
  const now = nowIso();
  return { ...input, id: generateEntityId(), createdAt: now, updatedAt: now };
}

export function createMarketplaceLicense(
  input: Omit<MarketplaceLicense, "id" | "licenseKey" | "activatedSeats" | "createdAt" | "updatedAt"> & {
    licenseKey?: string;
  }
): MarketplaceLicense {
  const now = nowIso();
  return {
    ...input,
    licenseKey: input.licenseKey ?? generateLicenseKey(),
    activatedSeats: 0,
    id: generateEntityId(),
    createdAt: now,
    updatedAt: now,
  };
}

export function createRevenueShareRecord(
  input: Omit<RevenueShareRecord, "id" | "createdAt" | "updatedAt">
): RevenueShareRecord {
  const now = nowIso();
  return { ...input, id: generateEntityId(), createdAt: now, updatedAt: now };
}

export function createModerationItem(
  input: Omit<ModerationQueueItem, "id" | "createdAt" | "updatedAt" | "status">
): ModerationQueueItem {
  const now = nowIso();
  return {
    ...input,
    status: ModerationStatus.PENDING,
    id: generateEntityId(),
    createdAt: now,
    updatedAt: now,
  };
}

export function createVerificationRequest(
  input: Omit<VerificationRequest, "id" | "createdAt" | "updatedAt" | "status">
): VerificationRequest {
  const now = nowIso();
  return {
    ...input,
    status: VerificationStatus.PENDING,
    id: generateEntityId(),
    createdAt: now,
    updatedAt: now,
  };
}

export function createFreeProduct(input: Omit<ProductFactoryInput, "priceAmount"> & { priceAmount?: number }): MarketplaceProduct {
  return createMarketplaceProduct({
    ...input,
    priceAmount: input.priceAmount ?? 0,
    visibility: input.visibility ?? ProductVisibility.FREE,
  });
}

export function createEnterpriseLicenseProduct(input: ProductFactoryInput): MarketplaceProduct {
  return createMarketplaceProduct({
    ...input,
    visibility: ProductVisibility.ENTERPRISE_LICENSE,
  });
}

export function resolveLicenseTypeFromVisibility(
  visibility: ProductVisibility
): MarketplaceLicenseType {
  switch (visibility) {
    case ProductVisibility.ENTERPRISE_LICENSE:
      return MarketplaceLicenseType.ENTERPRISE;
    case ProductVisibility.SUBSCRIPTION:
      return MarketplaceLicenseType.SUBSCRIPTION;
    default:
      return MarketplaceLicenseType.INDIVIDUAL;
  }
}

export { zeroMoney };
