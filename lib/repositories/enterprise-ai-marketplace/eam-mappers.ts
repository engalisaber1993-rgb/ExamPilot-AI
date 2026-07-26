/**
 * Enterprise AI Marketplace — Prisma mappers.
 */

import type {
  EamAffiliateRecord as PrismaAffiliate,
  EamAiScoreSnapshot as PrismaAiScore,
  EamCompareEntry as PrismaCompare,
  EamContentAssignment as PrismaAssignment,
  EamCopyrightReport as PrismaCopyright,
  EamCoupon as PrismaCoupon,
  EamEnterpriseLicense as PrismaLicense,
  EamLibraryEntry as PrismaLibrary,
  EamListing as PrismaListing,
  EamListingVersion as PrismaVersion,
  EamModerationRecord as PrismaModeration,
  EamRecentlyViewed as PrismaRecentlyViewed,
  EamSeller as PrismaSeller,
  EamWishlistEntry as PrismaWishlist,
  EamWithdrawal as PrismaWithdrawal,
} from "@/lib/generated/prisma";
import type {
  EamAffiliateRecord,
  EamAiScoreSnapshot,
  EamCompareEntry,
  EamContentAssignment,
  EamCopyrightReport,
  EamCoupon,
  EamEnterpriseLicense,
  EamLibraryEntry,
  EamListing,
  EamListingVersion,
  EamModerationRecord,
  EamRecentlyViewed,
  EamSeller,
  EamWishlistEntry,
  EamWithdrawal,
} from "@/types/enterprise-ai-marketplace";
import { EamCurrencyCode } from "@/types/enterprise-ai-marketplace";

import { asJsonValue } from "../base/utils";

function mapMoney(amountCents: number, currency = "USD") {
  return { amount: amountCents / 100, currency: currency as (typeof EamCurrencyCode)[keyof typeof EamCurrencyCode] };
}

function toIso(d: Date | null | undefined): string | null | undefined {
  return d ? d.toISOString() : d ?? undefined;
}

export function mapPrismaSeller(row: PrismaSeller): EamSeller {
  return {
    id: row.id,
    userId: row.userId,
    organizationId: row.organizationId,
    sellerKind: row.sellerKind.toLowerCase() as EamSeller["sellerKind"],
    displayName: row.displayName,
    slug: row.slug,
    bio: row.bio ?? undefined,
    avatarUrl: row.avatarUrl ?? undefined,
    bannerUrl: row.bannerUrl ?? undefined,
    isVerified: row.isVerified,
    isActive: row.isActive,
    followerCount: row.followerCount,
    totalProducts: row.totalProducts,
    totalSales: row.totalSales,
    totalRevenue: mapMoney(row.totalRevenueCents, row.metadata ? undefined : "USD"),
    averageRating: row.averageRating,
    revenueSharePct: row.revenueSharePct,
    metadata: (row.metadata as Record<string, unknown>) ?? undefined,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    deletedAt: toIso(row.deletedAt),
  };
}

export function mapPrismaListing(row: PrismaListing): EamListing {
  return {
    id: row.id,
    sellerId: row.sellerId,
    productKind: row.productKind.toLowerCase() as EamListing["productKind"],
    pricingModel: row.pricingModel.toLowerCase() as EamListing["pricingModel"],
    status: row.status.toLowerCase() as EamListing["status"],
    slug: row.slug,
    title: row.title,
    description: row.description ?? undefined,
    shortDescription: row.shortDescription ?? undefined,
    price: mapMoney(row.priceCents, row.currency),
    compareAtPrice: row.compareAtPriceCents != null ? mapMoney(row.compareAtPriceCents, row.currency) : null,
    rentalDays: row.rentalDays,
    isFeatured: row.isFeatured,
    isOfficial: row.isOfficial,
    currentVersionId: row.currentVersionId,
    certificationIds: row.certificationIds,
    categoryIds: row.categoryIds,
    tagIds: row.tagIds,
    qualityScore: row.qualityScore ?? undefined,
    difficultyScore: row.difficultyScore ?? undefined,
    readabilityScore: row.readabilityScore ?? undefined,
    coverageScore: row.coverageScore ?? undefined,
    popularityScore: row.popularityScore ?? undefined,
    successScore: row.successScore ?? undefined,
    averageRating: row.averageRating,
    reviewCount: row.reviewCount,
    downloadCount: row.downloadCount,
    purchaseCount: row.purchaseCount,
    wishlistCount: row.wishlistCount,
    aiSummary: row.aiSummary ?? undefined,
    aiDescription: row.aiDescription ?? undefined,
    aiPreview: row.aiPreview ?? undefined,
    aiTags: row.aiTags,
    aiKeywords: row.aiKeywords,
    recommendedAudience: row.recommendedAudience,
    publishedAt: toIso(row.publishedAt),
    metadata: (row.metadata as Record<string, unknown>) ?? undefined,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    deletedAt: toIso(row.deletedAt),
  };
}

export function mapPrismaVersion(row: PrismaVersion): EamListingVersion {
  return {
    id: row.id,
    listingId: row.listingId,
    versionNumber: row.versionNumber,
    changelog: row.changelog ?? undefined,
    contentRef: row.contentRef ? (row.contentRef as EamListingVersion["contentRef"]) : null,
    isCurrent: row.isCurrent,
    publishedAt: toIso(row.publishedAt),
    metadata: (row.metadata as Record<string, unknown>) ?? undefined,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    deletedAt: toIso(row.deletedAt),
  };
}

export function mapPrismaAiScore(row: PrismaAiScore): EamAiScoreSnapshot {
  return {
    id: row.id,
    listingId: row.listingId,
    qualityScore: row.qualityScore,
    difficultyScore: row.difficultyScore,
    readabilityScore: row.readabilityScore,
    coverageScore: row.coverageScore,
    popularityScore: row.popularityScore,
    successScore: row.successScore,
    recommendedAudience: row.recommendedAudience,
    aiTags: row.aiTags,
    aiKeywords: row.aiKeywords,
    aiSummary: row.aiSummary ?? undefined,
    aiDescription: row.aiDescription ?? undefined,
    aiPreview: row.aiPreview ?? undefined,
    generatedAt: row.generatedAt.toISOString(),
    metadata: (row.metadata as Record<string, unknown>) ?? undefined,
  };
}

export function mapPrismaWishlist(row: PrismaWishlist): EamWishlistEntry {
  return { id: row.id, userId: row.userId, listingId: row.listingId, addedAt: row.addedAt.toISOString() };
}

export function mapPrismaCompare(row: PrismaCompare): EamCompareEntry {
  return { id: row.id, userId: row.userId, listingId: row.listingId, addedAt: row.addedAt.toISOString() };
}

export function mapPrismaRecentlyViewed(row: PrismaRecentlyViewed): EamRecentlyViewed {
  return { id: row.id, userId: row.userId, listingId: row.listingId, viewedAt: row.viewedAt.toISOString() };
}

export function mapPrismaLibrary(row: PrismaLibrary): EamLibraryEntry {
  return {
    id: row.id,
    userId: row.userId,
    listingId: row.listingId,
    purchaseId: row.purchaseId,
    licenseId: row.licenseId,
    progressPct: row.progressPct,
    lastAccessAt: toIso(row.lastAccessAt),
    acquiredAt: row.acquiredAt.toISOString(),
    metadata: (row.metadata as Record<string, unknown>) ?? undefined,
  };
}

export function mapPrismaLicense(row: PrismaLicense): EamEnterpriseLicense {
  return {
    id: row.id,
    organizationId: row.organizationId,
    listingId: row.listingId,
    licenseKey: row.licenseKey,
    status: row.status.toLowerCase() as EamEnterpriseLicense["status"],
    seatLimit: row.seatLimit,
    activatedSeats: row.activatedSeats,
    purchasedBy: row.purchasedBy,
    expiresAt: toIso(row.expiresAt),
    metadata: (row.metadata as Record<string, unknown>) ?? undefined,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    deletedAt: toIso(row.deletedAt),
  };
}

export function mapPrismaAssignment(row: PrismaAssignment): EamContentAssignment {
  return {
    id: row.id,
    licenseId: row.licenseId,
    userId: row.userId,
    assignedBy: row.assignedBy,
    completionPct: row.completionPct,
    completedAt: toIso(row.completedAt),
    assignedAt: row.assignedAt.toISOString(),
    metadata: (row.metadata as Record<string, unknown>) ?? undefined,
  };
}

export function mapPrismaModeration(row: PrismaModeration): EamModerationRecord {
  return {
    id: row.id,
    listingId: row.listingId,
    action: row.action.toLowerCase() as EamModerationRecord["action"],
    moderatorId: row.moderatorId,
    reason: row.reason ?? undefined,
    notes: row.notes ?? undefined,
    metadata: (row.metadata as Record<string, unknown>) ?? undefined,
    createdAt: row.createdAt.toISOString(),
  };
}

export function mapPrismaCopyright(row: PrismaCopyright): EamCopyrightReport {
  return {
    id: row.id,
    listingId: row.listingId,
    reporterId: row.reporterId,
    description: row.description,
    evidence: row.evidence,
    status: row.status as EamCopyrightReport["status"],
    resolvedBy: row.resolvedBy,
    resolvedAt: toIso(row.resolvedAt),
    metadata: (row.metadata as Record<string, unknown>) ?? undefined,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function mapPrismaAffiliate(row: PrismaAffiliate): EamAffiliateRecord {
  return {
    id: row.id,
    affiliateId: row.affiliateId,
    listingId: row.listingId,
    referralCode: row.referralCode,
    clickCount: row.clickCount,
    conversionCount: row.conversionCount,
    commission: mapMoney(row.commissionCents),
    metadata: (row.metadata as Record<string, unknown>) ?? undefined,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function mapPrismaWithdrawal(row: PrismaWithdrawal): EamWithdrawal {
  return {
    id: row.id,
    sellerId: row.sellerId,
    amount: mapMoney(row.amountCents, row.currency),
    status: row.status.toLowerCase() as EamWithdrawal["status"],
    method: row.method ?? undefined,
    reference: row.reference ?? undefined,
    processedAt: toIso(row.processedAt),
    metadata: (row.metadata as Record<string, unknown>) ?? undefined,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function mapPrismaCoupon(row: PrismaCoupon): EamCoupon {
  return {
    id: row.id,
    code: row.code,
    discountType: row.discountType as EamCoupon["discountType"],
    discountValue: row.discountValue,
    currency: row.currency ?? undefined,
    maxRedemptions: row.maxRedemptions,
    redemptionCount: row.redemptionCount,
    validFrom: toIso(row.validFrom),
    validUntil: toIso(row.validUntil),
    listingIds: row.listingIds,
    sellerId: row.sellerId,
    isActive: row.isActive,
    metadata: (row.metadata as Record<string, unknown>) ?? undefined,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    deletedAt: toIso(row.deletedAt),
  };
}

function toPrismaEnum(value: string): string {
  return value.toUpperCase();
}

export function listingToPrismaData(listing: EamListing) {
  return {
    sellerId: listing.sellerId,
    productKind: toPrismaEnum(listing.productKind) as PrismaListing["productKind"],
    pricingModel: toPrismaEnum(listing.pricingModel) as PrismaListing["pricingModel"],
    status: toPrismaEnum(listing.status) as PrismaListing["status"],
    slug: listing.slug,
    title: listing.title,
    description: listing.description,
    shortDescription: listing.shortDescription,
    priceCents: Math.round(listing.price.amount * 100),
    compareAtPriceCents: listing.compareAtPrice ? Math.round(listing.compareAtPrice.amount * 100) : null,
    currency: listing.price.currency,
    rentalDays: listing.rentalDays,
    isFeatured: listing.isFeatured,
    isOfficial: listing.isOfficial,
    currentVersionId: listing.currentVersionId,
    certificationIds: listing.certificationIds,
    categoryIds: listing.categoryIds,
    tagIds: listing.tagIds,
    qualityScore: listing.qualityScore,
    difficultyScore: listing.difficultyScore,
    readabilityScore: listing.readabilityScore,
    coverageScore: listing.coverageScore,
    popularityScore: listing.popularityScore,
    successScore: listing.successScore,
    averageRating: listing.averageRating,
    reviewCount: listing.reviewCount,
    downloadCount: listing.downloadCount,
    purchaseCount: listing.purchaseCount,
    wishlistCount: listing.wishlistCount,
    aiSummary: listing.aiSummary,
    aiDescription: listing.aiDescription,
    aiPreview: listing.aiPreview,
    aiTags: listing.aiTags,
    aiKeywords: listing.aiKeywords,
    recommendedAudience: listing.recommendedAudience,
    publishedAt: listing.publishedAt ? new Date(listing.publishedAt) : null,
    metadata: listing.metadata ? asJsonValue(listing.metadata) : undefined,
    deletedAt: listing.deletedAt ? new Date(listing.deletedAt) : null,
  };
}

export function sellerToPrismaData(seller: EamSeller) {
  return {
    userId: seller.userId,
    organizationId: seller.organizationId,
    sellerKind: toPrismaEnum(seller.sellerKind) as PrismaSeller["sellerKind"],
    displayName: seller.displayName,
    slug: seller.slug,
    bio: seller.bio,
    avatarUrl: seller.avatarUrl,
    bannerUrl: seller.bannerUrl,
    isVerified: seller.isVerified,
    isActive: seller.isActive,
    followerCount: seller.followerCount,
    totalProducts: seller.totalProducts,
    totalSales: seller.totalSales,
    totalRevenueCents: Math.round(seller.totalRevenue.amount * 100),
    averageRating: seller.averageRating,
    revenueSharePct: seller.revenueSharePct,
    metadata: seller.metadata ? asJsonValue(seller.metadata) : undefined,
    deletedAt: seller.deletedAt ? new Date(seller.deletedAt) : null,
  };
}

export { toPrismaEnum };
