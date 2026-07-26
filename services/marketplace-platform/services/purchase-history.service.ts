/**
 * Enterprise Marketplace Platform — purchase history service.
 */

import type {
  IMarketplaceBillingAdapter,
  IMarketplaceStore,
  IPurchaseHistoryService,
} from "@/types/marketplace-platform";
import { MarketplaceErrorCode } from "@/types/marketplace-platform";

import { createMarketplacePurchase } from "../factory/marketplace.factory";
import { failure, notFound, success } from "../utils/marketplace.utils";

type PurchaseHistoryServiceDeps = {
  store: IMarketplaceStore;
  billingAdapter?: IMarketplaceBillingAdapter;
};

export function createPurchaseHistoryService(
  deps: PurchaseHistoryServiceDeps
): IPurchaseHistoryService {
  const { store, billingAdapter } = deps;

  return {
    async record(purchase) {
      const saved = await store.purchases.save(createMarketplacePurchase(purchase));
      return success(saved);
    },

    async getById(id) {
      const purchase = await store.purchases.findById(id);
      if (!purchase) return notFound("Purchase", id);
      return success(purchase);
    },

    async list(query) {
      return success(await store.purchases.list(query));
    },

    async hasPurchased(userId, productId) {
      const existing = await store.purchases.findByUserAndProduct(userId, productId);
      if (existing) return success(true);

      if (billingAdapter) {
        const history = await billingAdapter.getPurchaseHistory(userId);
        if (history.success) {
          return success(history.data.includes(productId));
        }
      }

      return success(false);
    },
  };
}

void failure;
void MarketplaceErrorCode;
