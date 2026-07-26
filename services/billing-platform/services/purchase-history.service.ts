/**
 * Enterprise Billing Platform — purchase history service.
 */

import type { IBillingStore, IPurchaseHistoryService } from "@/types/billing-platform";

import { createPurchaseRecord } from "../factory/billing.factory";
import { success } from "../utils/billing.utils";

export function createPurchaseHistoryService(store: IBillingStore): IPurchaseHistoryService {
  return {
    async record(input) {
      const record = createPurchaseRecord(input);
      return success(await store.purchaseHistory.save(record));
    },

    async list(query) {
      return success(await store.purchaseHistory.list(query));
    },
  };
}
