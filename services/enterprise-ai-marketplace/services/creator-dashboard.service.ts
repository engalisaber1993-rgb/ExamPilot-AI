/**
 * Enterprise AI Marketplace — creator dashboard service.
 */

import type {
  IEamCreatorDashboardService,
  IEamEventBus,
  IEamStore,
} from "@/types/enterprise-ai-marketplace";
import { EamEventType, EamListingStatus, EamWithdrawalStatus } from "@/types/enterprise-ai-marketplace";

import { eamNotFound, eamSuccess, generateEamId, nowIso, zeroMoney } from "../utils/eam.utils";

type CreatorDashboardDeps = {
  store: IEamStore;
  eventBus?: IEamEventBus;
};

export function createEamCreatorDashboardService(deps: CreatorDashboardDeps): IEamCreatorDashboardService {
  const { store, eventBus } = deps;

  return {
    async getDashboard(sellerId) {
      const seller = await store.sellers.findById(sellerId);
      if (!seller) return eamNotFound("Seller", sellerId);

      const listings = await store.listings.list({ sellerId, pageSize: 1000 });
      const published = listings.items.filter((l) => l.status === EamListingStatus.PUBLISHED);
      const pending = listings.items.filter((l) => l.status === EamListingStatus.PENDING_REVIEW);

      const withdrawals = await store.withdrawals.list({
        sellerId,
        status: EamWithdrawalStatus.PENDING,
      });
      const pendingWithdrawals = withdrawals.items.reduce(
        (sum, w) => sum + w.amount.amount,
        0
      );

      const totalViews = listings.items.reduce((s, l) => s + l.downloadCount, 0);
      const conversionRate =
        totalViews > 0 ? Math.round((seller.totalSales / totalViews) * 10000) / 100 : 0;

      const topListings = [...listings.items]
        .sort((a, b) => b.purchaseCount - a.purchaseCount)
        .slice(0, 5);

      return eamSuccess({
        sellerId,
        sellerKind: seller.sellerKind,
        revenue: seller.totalRevenue,
        sales: seller.totalSales,
        downloads: listings.items.reduce((s, l) => s + l.downloadCount, 0),
        followers: seller.followerCount,
        averageRating: seller.averageRating,
        reviewCount: listings.items.reduce((s, l) => s + l.reviewCount, 0),
        products: listings.total,
        publishedProducts: published.length,
        pendingModeration: pending.length,
        conversionRate,
        refunds: 0,
        pendingWithdrawals: { ...zeroMoney(), amount: pendingWithdrawals },
        topListings,
        recentSales: seller.totalSales,
      });
    },

    async requestWithdrawal(sellerId, amountCents) {
      const seller = await store.sellers.findById(sellerId);
      if (!seller) return eamNotFound("Seller", sellerId);

      const withdrawal = await store.withdrawals.save({
        id: generateEamId(),
        sellerId,
        amount: { amount: amountCents / 100, currency: seller.totalRevenue.currency },
        status: EamWithdrawalStatus.PENDING,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      });

      await eventBus?.publish({
        eventId: generateEamId(),
        type: EamEventType.WITHDRAWAL_REQUESTED,
        timestamp: nowIso(),
        withdrawalId: withdrawal.id,
        sellerId,
      });

      return eamSuccess(withdrawal);
    },

    async listWithdrawals(query) {
      return eamSuccess(await store.withdrawals.list(query));
    },
  };
}
