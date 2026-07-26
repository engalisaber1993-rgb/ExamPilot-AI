/**
 * Enterprise AI Marketplace — admin moderation and revenue service.
 */

import type { IEamAdminService, IEamEventBus, IEamStore } from "@/types/enterprise-ai-marketplace";
import {
  EamEventType,
  EamListingStatus,
  EamModerationAction,
} from "@/types/enterprise-ai-marketplace";

import { eamNotFound, eamSuccess, generateEamId, nowIso, zeroMoney } from "../utils/eam.utils";

type AdminServiceDeps = {
  store: IEamStore;
  eventBus?: IEamEventBus;
};

export function createEamAdminService(deps: AdminServiceDeps): IEamAdminService {
  const { store, eventBus } = deps;

  async function moderateListing(
    listingId: string,
    moderatorId: string,
    action: typeof EamModerationAction[keyof typeof EamModerationAction],
    patch: Partial<import("@/types/enterprise-ai-marketplace").EamListing>,
    reason?: string
  ) {
    const listing = await store.listings.findById(listingId);
    if (!listing) return eamNotFound("Listing", listingId);

    const updated = await store.listings.save({ ...listing, ...patch, updatedAt: nowIso() });
    await store.moderation.save({
      id: generateEamId(),
      listingId,
      action,
      moderatorId,
      reason,
      createdAt: nowIso(),
    });

    await eventBus?.publish({
      eventId: generateEamId(),
      type: EamEventType.MODERATION_RESOLVED,
      timestamp: nowIso(),
      listingId,
      moderatorId,
    });

    return eamSuccess(updated);
  }

  return {
    async approveListing(listingId, moderatorId) {
      return moderateListing(
        listingId,
        moderatorId,
        EamModerationAction.APPROVE,
        { status: EamListingStatus.APPROVED }
      );
    },
    async rejectListing(listingId, moderatorId, reason) {
      return moderateListing(
        listingId,
        moderatorId,
        EamModerationAction.REJECT,
        { status: EamListingStatus.REJECTED },
        reason
      );
    },
    async featureListing(listingId, moderatorId) {
      return moderateListing(
        listingId,
        moderatorId,
        EamModerationAction.FEATURE,
        { isFeatured: true }
      );
    },
    async listPendingModeration(query) {
      return eamSuccess(
        await store.listings.list({
          ...query,
          status: EamListingStatus.PENDING_REVIEW,
        })
      );
    },
    async reportCopyright(input) {
      const report = await store.copyright.save({
        ...input,
        id: generateEamId(),
        status: "pending",
        createdAt: nowIso(),
        updatedAt: nowIso(),
      });
      return eamSuccess(report);
    },
    async listCopyrightReports(query) {
      return eamSuccess(await store.copyright.list(query));
    },
    async getRevenueDashboard() {
      const listings = await store.listings.list({ pageSize: 10000 });
      const sellers = await store.sellers.list({ pageSize: 1000 });
      const published = listings.items.filter((l) => l.status === EamListingStatus.PUBLISHED);
      const pending = listings.items.filter((l) => l.status === EamListingStatus.PENDING_REVIEW);
      const copyright = await store.copyright.list({ status: "pending" });

      const totalRevenue = sellers.items.reduce((s, seller) => s + seller.totalRevenue.amount, 0);
      const totalSales = sellers.items.reduce((s, seller) => s + seller.totalSales, 0);

      const revenueByProductKind: import("@/types/enterprise-ai-marketplace").EamAdminRevenueDashboard["revenueByProductKind"] = {};
      for (const listing of listings.items) {
        const key = listing.productKind;
        if (!revenueByProductKind[key]) revenueByProductKind[key] = zeroMoney();
        revenueByProductKind[key]!.amount += listing.purchaseCount * listing.price.amount;
      }

      const topSellers = [...sellers.items]
        .sort((a, b) => b.totalRevenue.amount - a.totalRevenue.amount)
        .slice(0, 10);

      return eamSuccess({
        totalRevenue: { ...zeroMoney(), amount: totalRevenue },
        totalSales,
        totalListings: listings.total,
        publishedListings: published.length,
        pendingModeration: pending.length,
        fraudFlags: 0,
        copyrightReports: copyright.total,
        topSellers,
        revenueByProductKind,
        revenueByPricingModel: {},
      });
    },
    async recordModeration(record) {
      return eamSuccess(await store.moderation.save({ ...record, id: generateEamId(), createdAt: nowIso() }));
    },
  };
}
