/**
 * Enterprise AI Marketplace — Prisma-backed store.
 */

import { PlatformModule } from "@/lib/generated/prisma";
import { prisma } from "@/lib/db/prisma";
import type {
  EamRevenueShareRecord,
  EamSearchDocument,
  IEamStore,
  ListingQuery,
  SellerQuery,
} from "@/types/enterprise-ai-marketplace";
import { paginateEam } from "@/services/enterprise-ai-marketplace/utils/eam.utils";

import { createPrismaEntityCollection } from "../base/entity-collection";
import { asJsonValue } from "../base/utils";
import {
  listingToPrismaData,
  mapPrismaAffiliate,
  mapPrismaAiScore,
  mapPrismaAssignment,
  mapPrismaCompare,
  mapPrismaCopyright,
  mapPrismaCoupon,
  mapPrismaLibrary,
  mapPrismaLicense,
  mapPrismaListing,
  mapPrismaModeration,
  mapPrismaRecentlyViewed,
  mapPrismaSeller,
  mapPrismaVersion,
  mapPrismaWishlist,
  mapPrismaWithdrawal,
  sellerToPrismaData,
  toPrismaEnum,
} from "./eam-mappers";

type SearchDocEntity = EamSearchDocument & { id: string };
type RevenueEntity = EamRevenueShareRecord;

const searchIndex = createPrismaEntityCollection<SearchDocEntity>(
  PlatformModule.ENTERPRISE_AI_MARKETPLACE,
  "search_document",
  (doc) => ({ lookupKey: doc.listingId })
);

const revenueRecords = createPrismaEntityCollection<RevenueEntity>(
  PlatformModule.ENTERPRISE_AI_MARKETPLACE,
  "revenue_share",
  (record) => ({ ownerId: record.sellerId, parentId: record.listingId })
);

function filterListings(rows: ReturnType<typeof mapPrismaListing>[], query?: ListingQuery) {
  let items = rows.filter((l) => !l.deletedAt);
  if (query?.sellerId) items = items.filter((l) => l.sellerId === query.sellerId);
  if (query?.productKind) items = items.filter((l) => l.productKind === query.productKind);
  if (query?.productKinds?.length) items = items.filter((l) => query.productKinds!.includes(l.productKind));
  if (query?.pricingModel) items = items.filter((l) => l.pricingModel === query.pricingModel);
  if (query?.status) items = items.filter((l) => l.status === query.status);
  if (query?.statuses?.length) items = items.filter((l) => query.statuses!.includes(l.status));
  if (query?.isFeatured !== undefined) items = items.filter((l) => l.isFeatured === query.isFeatured);
  if (query?.isOfficial !== undefined) items = items.filter((l) => l.isOfficial === query.isOfficial);
  if (query?.certificationId) items = items.filter((l) => l.certificationIds.includes(query.certificationId!));
  if (query?.categoryId) items = items.filter((l) => l.categoryIds.includes(query.categoryId!));
  if (query?.tagId) items = items.filter((l) => l.tagIds.includes(query.tagId!));
  if (query?.minQualityScore) items = items.filter((l) => (l.qualityScore ?? 0) >= query.minQualityScore!);
  if (query?.minPrice !== undefined) items = items.filter((l) => l.price.amount >= query.minPrice!);
  if (query?.maxPrice !== undefined) items = items.filter((l) => l.price.amount <= query.maxPrice!);
  if (query?.search) {
    const q = query.search.toLowerCase();
    items = items.filter(
      (l) =>
        l.title.toLowerCase().includes(q) ||
        l.description?.toLowerCase().includes(q) ||
        l.aiKeywords.some((k) => k.includes(q))
    );
  }
  return items;
}

export const prismaEnterpriseAiMarketplaceStore: IEamStore = {
  sellers: {
    async save(seller) {
      const data = sellerToPrismaData(seller);
      const row = seller.id
        ? await prisma.eamSeller.update({ where: { id: seller.id }, data })
        : await prisma.eamSeller.create({ data: { ...data, id: seller.id || undefined } });
      return mapPrismaSeller(row);
    },
    async findById(id) {
      const row = await prisma.eamSeller.findFirst({ where: { id, deletedAt: null } });
      return row ? mapPrismaSeller(row) : null;
    },
    async findByUserId(userId) {
      const row = await prisma.eamSeller.findFirst({ where: { userId, deletedAt: null } });
      return row ? mapPrismaSeller(row) : null;
    },
    async findByOrganizationId(orgId) {
      const row = await prisma.eamSeller.findFirst({ where: { organizationId: orgId, deletedAt: null } });
      return row ? mapPrismaSeller(row) : null;
    },
    async findBySlug(slug) {
      const row = await prisma.eamSeller.findFirst({ where: { slug, deletedAt: null } });
      return row ? mapPrismaSeller(row) : null;
    },
    async list(query) {
      const rows = await prisma.eamSeller.findMany({ where: { deletedAt: null } });
      let items = rows.map(mapPrismaSeller);
      if (query?.sellerKind) items = items.filter((s) => s.sellerKind === query.sellerKind);
      if (query?.isVerified !== undefined) items = items.filter((s) => s.isVerified === query.isVerified);
      if (query?.isActive !== undefined) items = items.filter((s) => s.isActive === query.isActive);
      if (query?.search) {
        const q = query.search.toLowerCase();
        items = items.filter((s) => s.displayName.toLowerCase().includes(q) || s.slug.includes(q));
      }
      return paginateEam(items, query);
    },
  },

  listings: {
    async save(listing) {
      const data = listingToPrismaData(listing);
      const row = listing.id
        ? await prisma.eamListing.update({ where: { id: listing.id }, data })
        : await prisma.eamListing.create({ data: { ...data, id: listing.id || undefined } });
      return mapPrismaListing(row);
    },
    async findById(id) {
      const row = await prisma.eamListing.findFirst({ where: { id, deletedAt: null } });
      return row ? mapPrismaListing(row) : null;
    },
    async findBySlug(slug) {
      const row = await prisma.eamListing.findFirst({ where: { slug, deletedAt: null } });
      return row ? mapPrismaListing(row) : null;
    },
    async list(query) {
      const rows = await prisma.eamListing.findMany({ where: { deletedAt: null } });
      return paginateEam(filterListings(rows.map(mapPrismaListing), query), query);
    },
    async delete(id) {
      await prisma.eamListing.update({ where: { id }, data: { deletedAt: new Date() } });
      return true;
    },
  },

  listingVersions: {
    async save(version) {
      const row = version.id
        ? await prisma.eamListingVersion.update({
            where: { id: version.id },
            data: {
              listingId: version.listingId,
              versionNumber: version.versionNumber,
              changelog: version.changelog,
              contentRef: version.contentRef ? asJsonValue(version.contentRef) : undefined,
              isCurrent: version.isCurrent,
              publishedAt: version.publishedAt ? new Date(version.publishedAt) : null,
              metadata: version.metadata ? asJsonValue(version.metadata) : undefined,
            },
          })
        : await prisma.eamListingVersion.create({
            data: {
              listingId: version.listingId,
              versionNumber: version.versionNumber,
              changelog: version.changelog,
              contentRef: version.contentRef ? asJsonValue(version.contentRef) : undefined,
              isCurrent: version.isCurrent,
              publishedAt: version.publishedAt ? new Date(version.publishedAt) : null,
              metadata: version.metadata ? asJsonValue(version.metadata) : undefined,
            },
          });
      return mapPrismaVersion(row);
    },
    async findById(id) {
      const row = await prisma.eamListingVersion.findFirst({ where: { id, deletedAt: null } });
      return row ? mapPrismaVersion(row) : null;
    },
    async findByListingId(listingId) {
      const rows = await prisma.eamListingVersion.findMany({
        where: { listingId, deletedAt: null },
        orderBy: { createdAt: "desc" },
      });
      return rows.map(mapPrismaVersion);
    },
    async findCurrent(listingId) {
      const row = await prisma.eamListingVersion.findFirst({
        where: { listingId, isCurrent: true, deletedAt: null },
      });
      return row ? mapPrismaVersion(row) : null;
    },
  },

  aiScores: {
    async save(snapshot) {
      const row = await prisma.eamAiScoreSnapshot.create({
        data: {
          listingId: snapshot.listingId,
          qualityScore: snapshot.qualityScore,
          difficultyScore: snapshot.difficultyScore,
          readabilityScore: snapshot.readabilityScore,
          coverageScore: snapshot.coverageScore,
          popularityScore: snapshot.popularityScore,
          successScore: snapshot.successScore,
          recommendedAudience: snapshot.recommendedAudience,
          aiTags: snapshot.aiTags,
          aiKeywords: snapshot.aiKeywords,
          aiSummary: snapshot.aiSummary,
          aiDescription: snapshot.aiDescription,
          aiPreview: snapshot.aiPreview,
          metadata: snapshot.metadata ? asJsonValue(snapshot.metadata) : undefined,
        },
      });
      return mapPrismaAiScore(row);
    },
    async findLatest(listingId) {
      const row = await prisma.eamAiScoreSnapshot.findFirst({
        where: { listingId },
        orderBy: { generatedAt: "desc" },
      });
      return row ? mapPrismaAiScore(row) : null;
    },
    async listByListing(listingId) {
      const rows = await prisma.eamAiScoreSnapshot.findMany({
        where: { listingId },
        orderBy: { generatedAt: "desc" },
      });
      return rows.map(mapPrismaAiScore);
    },
  },

  wishlists: {
    async save(entry) {
      const row = await prisma.eamWishlistEntry.upsert({
        where: { userId_listingId: { userId: entry.userId, listingId: entry.listingId } },
        create: { userId: entry.userId, listingId: entry.listingId },
        update: { addedAt: new Date(entry.addedAt) },
      });
      return mapPrismaWishlist(row);
    },
    async findByUserAndListing(userId, listingId) {
      const row = await prisma.eamWishlistEntry.findUnique({
        where: { userId_listingId: { userId, listingId } },
      });
      return row ? mapPrismaWishlist(row) : null;
    },
    async list(query) {
      const rows = await prisma.eamWishlistEntry.findMany({
        where: { userId: query.userId },
        orderBy: { addedAt: "desc" },
      });
      return paginateEam(rows.map(mapPrismaWishlist), query);
    },
    async delete(id) {
      await prisma.eamWishlistEntry.delete({ where: { id } });
      return true;
    },
  },

  compare: {
    async save(entry) {
      const row = await prisma.eamCompareEntry.upsert({
        where: { userId_listingId: { userId: entry.userId, listingId: entry.listingId } },
        create: { userId: entry.userId, listingId: entry.listingId },
        update: { addedAt: new Date(entry.addedAt) },
      });
      return mapPrismaCompare(row);
    },
    async findByUserAndListing(userId, listingId) {
      const row = await prisma.eamCompareEntry.findUnique({
        where: { userId_listingId: { userId, listingId } },
      });
      return row ? mapPrismaCompare(row) : null;
    },
    async listByUser(userId) {
      const rows = await prisma.eamCompareEntry.findMany({ where: { userId } });
      return rows.map(mapPrismaCompare);
    },
    async delete(id) {
      await prisma.eamCompareEntry.delete({ where: { id } });
      return true;
    },
    async countByUser(userId) {
      return prisma.eamCompareEntry.count({ where: { userId } });
    },
  },

  recentlyViewed: {
    async save(entry) {
      const row = await prisma.eamRecentlyViewed.upsert({
        where: { userId_listingId: { userId: entry.userId, listingId: entry.listingId } },
        create: { userId: entry.userId, listingId: entry.listingId },
        update: { viewedAt: new Date(entry.viewedAt) },
      });
      return mapPrismaRecentlyViewed(row);
    },
    async list(query) {
      const rows = await prisma.eamRecentlyViewed.findMany({
        where: { userId: query.userId },
        orderBy: { viewedAt: "desc" },
      });
      return paginateEam(rows.map(mapPrismaRecentlyViewed), query);
    },
    async upsert(userId, listingId) {
      const row = await prisma.eamRecentlyViewed.upsert({
        where: { userId_listingId: { userId, listingId } },
        create: { userId, listingId },
        update: { viewedAt: new Date() },
      });
      return mapPrismaRecentlyViewed(row);
    },
  },

  library: {
    async save(entry) {
      const row = await prisma.eamLibraryEntry.upsert({
        where: { userId_listingId: { userId: entry.userId, listingId: entry.listingId } },
        create: {
          userId: entry.userId,
          listingId: entry.listingId,
          purchaseId: entry.purchaseId,
          licenseId: entry.licenseId,
          progressPct: entry.progressPct,
          lastAccessAt: entry.lastAccessAt ? new Date(entry.lastAccessAt) : null,
          acquiredAt: new Date(entry.acquiredAt),
          metadata: entry.metadata ? asJsonValue(entry.metadata) : undefined,
        },
        update: {
          progressPct: entry.progressPct,
          lastAccessAt: entry.lastAccessAt ? new Date(entry.lastAccessAt) : null,
          metadata: entry.metadata ? asJsonValue(entry.metadata) : undefined,
        },
      });
      return mapPrismaLibrary(row);
    },
    async findByUserAndListing(userId, listingId) {
      const row = await prisma.eamLibraryEntry.findUnique({
        where: { userId_listingId: { userId, listingId } },
      });
      return row ? mapPrismaLibrary(row) : null;
    },
    async list(query) {
      const rows = await prisma.eamLibraryEntry.findMany({
        where: { userId: query.userId },
        orderBy: { lastAccessAt: "desc" },
      });
      let items = rows.map(mapPrismaLibrary);
      if (query.inProgress) items = items.filter((e) => e.progressPct < 100);
      return paginateEam(items, query);
    },
  },

  licenses: {
    async save(license) {
      const data = {
        organizationId: license.organizationId,
        listingId: license.listingId,
        licenseKey: license.licenseKey,
        status: toPrismaEnum(license.status) as "ACTIVE" | "EXPIRED" | "REVOKED" | "PENDING",
        seatLimit: license.seatLimit,
        activatedSeats: license.activatedSeats,
        purchasedBy: license.purchasedBy,
        expiresAt: license.expiresAt ? new Date(license.expiresAt) : null,
        metadata: license.metadata ? asJsonValue(license.metadata) : undefined,
      };
      const row = license.id
        ? await prisma.eamEnterpriseLicense.update({ where: { id: license.id }, data })
        : await prisma.eamEnterpriseLicense.create({ data });
      return mapPrismaLicense(row);
    },
    async findById(id) {
      const row = await prisma.eamEnterpriseLicense.findFirst({ where: { id, deletedAt: null } });
      return row ? mapPrismaLicense(row) : null;
    },
    async findByKey(licenseKey) {
      const row = await prisma.eamEnterpriseLicense.findFirst({ where: { licenseKey, deletedAt: null } });
      return row ? mapPrismaLicense(row) : null;
    },
    async list(query) {
      const where: Record<string, unknown> = { deletedAt: null };
      if (query?.organizationId) where.organizationId = query.organizationId;
      if (query?.listingId) where.listingId = query.listingId;
      if (query?.status) where.status = toPrismaEnum(query.status);
      const rows = await prisma.eamEnterpriseLicense.findMany({ where });
      return paginateEam(rows.map(mapPrismaLicense), query);
    },
  },

  assignments: {
    async save(assignment) {
      const row = await prisma.eamContentAssignment.upsert({
        where: { licenseId_userId: { licenseId: assignment.licenseId, userId: assignment.userId } },
        create: {
          licenseId: assignment.licenseId,
          userId: assignment.userId,
          assignedBy: assignment.assignedBy,
          completionPct: assignment.completionPct,
          completedAt: assignment.completedAt ? new Date(assignment.completedAt) : null,
          metadata: assignment.metadata ? asJsonValue(assignment.metadata) : undefined,
        },
        update: {
          completionPct: assignment.completionPct,
          completedAt: assignment.completedAt ? new Date(assignment.completedAt) : null,
          metadata: assignment.metadata ? asJsonValue(assignment.metadata) : undefined,
        },
      });
      return mapPrismaAssignment(row);
    },
    async findByLicenseAndUser(licenseId, userId) {
      const row = await prisma.eamContentAssignment.findUnique({
        where: { licenseId_userId: { licenseId, userId } },
      });
      return row ? mapPrismaAssignment(row) : null;
    },
    async list(query) {
      const where: Record<string, unknown> = {};
      if (query?.licenseId) where.licenseId = query.licenseId;
      if (query?.userId) where.userId = query.userId;
      const rows = await prisma.eamContentAssignment.findMany({ where });
      return paginateEam(rows.map(mapPrismaAssignment), query);
    },
  },

  moderation: {
    async save(record) {
      const row = await prisma.eamModerationRecord.create({
        data: {
          listingId: record.listingId,
          action: toPrismaEnum(record.action) as "APPROVE" | "REJECT" | "FEATURE" | "UNFEATURE" | "SUSPEND" | "FLAG_FRAUD",
          moderatorId: record.moderatorId,
          reason: record.reason,
          notes: record.notes,
          metadata: record.metadata ? asJsonValue(record.metadata) : undefined,
        },
      });
      return mapPrismaModeration(row);
    },
    async list(query) {
      const rows = await prisma.eamModerationRecord.findMany({ orderBy: { createdAt: "desc" } });
      void query;
      return paginateEam(rows.map(mapPrismaModeration), query);
    },
  },

  copyright: {
    async save(report) {
      const row = report.id
        ? await prisma.eamCopyrightReport.update({
            where: { id: report.id },
            data: {
              description: report.description,
              evidence: report.evidence,
              status: report.status,
              resolvedBy: report.resolvedBy,
              resolvedAt: report.resolvedAt ? new Date(report.resolvedAt) : null,
              metadata: report.metadata ? asJsonValue(report.metadata) : undefined,
            },
          })
        : await prisma.eamCopyrightReport.create({
            data: {
              listingId: report.listingId,
              reporterId: report.reporterId,
              description: report.description,
              evidence: report.evidence,
              status: report.status,
              metadata: report.metadata ? asJsonValue(report.metadata) : undefined,
            },
          });
      return mapPrismaCopyright(row);
    },
    async findById(id) {
      const row = await prisma.eamCopyrightReport.findUnique({ where: { id } });
      return row ? mapPrismaCopyright(row) : null;
    },
    async list(query) {
      const where: Record<string, unknown> = {};
      if (query?.status) where.status = query.status;
      if (query?.listingId) where.listingId = query.listingId;
      const rows = await prisma.eamCopyrightReport.findMany({ where, orderBy: { createdAt: "desc" } });
      return paginateEam(rows.map(mapPrismaCopyright), query);
    },
  },

  affiliates: {
    async save(record) {
      const row = await prisma.eamAffiliateRecord.upsert({
        where: { referralCode: record.referralCode },
        create: {
          affiliateId: record.affiliateId,
          listingId: record.listingId,
          referralCode: record.referralCode,
          clickCount: record.clickCount,
          conversionCount: record.conversionCount,
          commissionCents: Math.round(record.commission.amount * 100),
          metadata: record.metadata ? asJsonValue(record.metadata) : undefined,
        },
        update: {
          clickCount: record.clickCount,
          conversionCount: record.conversionCount,
          commissionCents: Math.round(record.commission.amount * 100),
          metadata: record.metadata ? asJsonValue(record.metadata) : undefined,
        },
      });
      return mapPrismaAffiliate(row);
    },
    async findByReferralCode(code) {
      const row = await prisma.eamAffiliateRecord.findUnique({ where: { referralCode: code } });
      return row ? mapPrismaAffiliate(row) : null;
    },
  },

  withdrawals: {
    async save(withdrawal) {
      const data = {
        sellerId: withdrawal.sellerId,
        amountCents: Math.round(withdrawal.amount.amount * 100),
        currency: withdrawal.amount.currency,
        status: toPrismaEnum(withdrawal.status) as "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED" | "CANCELLED",
        method: withdrawal.method,
        reference: withdrawal.reference,
        processedAt: withdrawal.processedAt ? new Date(withdrawal.processedAt) : null,
        metadata: withdrawal.metadata ? asJsonValue(withdrawal.metadata) : undefined,
      };
      const row = withdrawal.id
        ? await prisma.eamWithdrawal.update({ where: { id: withdrawal.id }, data })
        : await prisma.eamWithdrawal.create({ data });
      return mapPrismaWithdrawal(row);
    },
    async findById(id) {
      const row = await prisma.eamWithdrawal.findUnique({ where: { id } });
      return row ? mapPrismaWithdrawal(row) : null;
    },
    async list(query) {
      const where: Record<string, unknown> = {};
      if (query?.sellerId) where.sellerId = query.sellerId;
      if (query?.status) where.status = toPrismaEnum(query.status);
      const rows = await prisma.eamWithdrawal.findMany({ where, orderBy: { createdAt: "desc" } });
      return paginateEam(rows.map(mapPrismaWithdrawal), query);
    },
  },

  coupons: {
    async save(coupon) {
      const data = {
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        currency: coupon.currency,
        maxRedemptions: coupon.maxRedemptions,
        redemptionCount: coupon.redemptionCount,
        validFrom: coupon.validFrom ? new Date(coupon.validFrom) : null,
        validUntil: coupon.validUntil ? new Date(coupon.validUntil) : null,
        listingIds: coupon.listingIds,
        sellerId: coupon.sellerId,
        isActive: coupon.isActive,
        metadata: coupon.metadata ? asJsonValue(coupon.metadata) : undefined,
      };
      const row = coupon.id
        ? await prisma.eamCoupon.update({ where: { id: coupon.id }, data })
        : await prisma.eamCoupon.create({ data });
      return mapPrismaCoupon(row);
    },
    async findByCode(code) {
      const row = await prisma.eamCoupon.findFirst({ where: { code, deletedAt: null, isActive: true } });
      return row ? mapPrismaCoupon(row) : null;
    },
  },

  revenue: {
    save: (record) => revenueRecords.save(record),
    listBySeller: async (sellerId) => {
      const all = await revenueRecords.listAll();
      return all.filter((r: EamRevenueShareRecord) => r.sellerId === sellerId);
    },
  },

  searchIndex: {
    save: (doc) => searchIndex.save(doc),
    findByListingId: async (listingId) => {
      const all = await searchIndex.listAll();
      return all.find((d: SearchDocEntity) => d.listingId === listingId) ?? null;
    },
    listAll: () => searchIndex.listAll(),
    delete: async (listingId) => {
      const doc = await prismaEnterpriseAiMarketplaceStore.searchIndex.findByListingId(listingId);
      if (!doc) return false;
      return searchIndex.softDelete(doc.id);
    },
  },
};
