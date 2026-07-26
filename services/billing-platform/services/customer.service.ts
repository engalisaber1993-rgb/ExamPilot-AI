/**
 * Enterprise Billing Platform — customer service.
 */

import type { IBillingStore, ICustomerService } from "@/types/billing-platform";

import { createCustomer } from "../factory/billing.factory";
import { notFound, nowIso, success } from "../utils/billing.utils";

export function createCustomerService(store: IBillingStore): ICustomerService {
  return {
    async create(input) {
      const customer = createCustomer(input);
      return success(await store.customers.save(customer));
    },

    async getByUserId(userId) {
      const customer = await store.customers.findByUserId(userId);
      return success(customer);
    },

    async update(customerId, patch) {
      const existing = await store.customers.findById(customerId);
      if (!existing) return notFound("Customer", customerId);
      return success(await store.customers.save({ ...existing, ...patch, updatedAt: nowIso() }));
    },
  };
}
