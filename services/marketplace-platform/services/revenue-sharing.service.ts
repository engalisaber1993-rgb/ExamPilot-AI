/**
 * Enterprise Marketplace Platform — revenue sharing service.
 */

import type {
  ICreatorEngine,
  IMarketplaceEventBus,
  IMarketplaceStore,
  IRevenueSharingEngine,
  IRevenueSharingService,
} from "@/types/marketplace-platform";
import { MarketplaceEventType } from "@/types/marketplace-platform";

import { createRevenueShareRecord } from "../factory/marketplace.factory";
import { generateEventId, notFound, nowIso, success } from "../utils/marketplace.utils";

type RevenueSharingServiceDeps = {
  store: IMarketplaceStore;
  revenueSharingEngine: IRevenueSharingEngine;
  creatorEngine: ICreatorEngine;
  eventBus?: IMarketplaceEventBus;
};

export function createRevenueSharingService(
  deps: RevenueSharingServiceDeps
): IRevenueSharingService {
  const { store, revenueSharingEngine, creatorEngine, eventBus } = deps;

  return {
    async distribute(purchaseId) {
      const purchase = await store.purchases.findById(purchaseId);
      if (!purchase) return notFound("Purchase", purchaseId);

      const product = await store.products.findById(purchase.productId);
      if (!product) return notFound("Product", purchase.productId);

      const creator = await store.creators.findById(product.sellerId);
      const sellerShare = creator?.revenueSharePercentage ?? creatorEngine.defaultRevenueShare(product.sellerType);

      const platformFee = revenueSharingEngine.computePlatformFee(purchase.amount, sellerShare);
      const netAmount = revenueSharingEngine.computeNet(purchase.amount, platformFee);
      const splits = revenueSharingEngine.computeSplits(
        purchase.amount,
        product.sellerId,
        sellerShare
      );

      const record = createRevenueShareRecord({
        productId: product.id,
        purchaseId,
        sellerId: product.sellerId,
        grossAmount: purchase.amount,
        platformFee,
        netAmount,
        splits,
        distributedAt: nowIso(),
      });

      const saved = await store.revenue.save(record);

      await eventBus?.publish({
        eventId: generateEventId(),
        type: MarketplaceEventType.REVENUE_DISTRIBUTED,
        timestamp: nowIso(),
        recordId: saved.id,
        sellerId: product.sellerId,
        amount: netAmount,
      });

      return success(saved);
    },

    async list(query) {
      return success(await store.revenue.list(query));
    },
  };
}
