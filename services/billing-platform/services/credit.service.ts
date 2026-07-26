/**
 * Enterprise Billing Platform — credit service.
 */

import type { IBillingStore, ICreditService } from "@/types/billing-platform";
import { BillingErrorCode, CreditType } from "@/types/billing-platform";

import {
  createServiceError,
  failure,
  generateEntityId,
  nowIso,
  success,
} from "../utils/billing.utils";

export function createCreditService(store: IBillingStore): ICreditService {
  return {
    async getBalance(customerId, unit) {
      let balance = await store.credits.findBalance(customerId, unit);
      if (!balance) {
        const now = nowIso();
        balance = await store.credits.saveBalance({
          id: generateEntityId(),
          customerId,
          balance: 0,
          unit,
          createdAt: now,
          updatedAt: now,
        });
      }
      return success(balance);
    },

    async grant(customerId, amount, unit, description) {
      const balanceResult = await this.getBalance(customerId, unit);
      if (!balanceResult.success) return balanceResult;

      const newBalance = balanceResult.data.balance + amount;
      const now = nowIso();

      await store.credits.saveBalance({
        ...balanceResult.data,
        balance: newBalance,
        updatedAt: now,
      });

      const entry = await store.credits.saveLedgerEntry({
        id: generateEntityId(),
        customerId,
        type: CreditType.GRANT,
        amount,
        unit,
        balanceAfter: newBalance,
        description,
        createdAt: now,
        updatedAt: now,
      });

      return success(entry);
    },

    async consume(customerId, amount, unit, description) {
      const balanceResult = await this.getBalance(customerId, unit);
      if (!balanceResult.success) return balanceResult;

      if (balanceResult.data.balance < amount) {
        return failure(createServiceError(BillingErrorCode.INSUFFICIENT_CREDITS, "Insufficient credits"));
      }

      const newBalance = balanceResult.data.balance - amount;
      const now = nowIso();

      await store.credits.saveBalance({
        ...balanceResult.data,
        balance: newBalance,
        updatedAt: now,
      });

      const entry = await store.credits.saveLedgerEntry({
        id: generateEntityId(),
        customerId,
        type: CreditType.USAGE,
        amount: -amount,
        unit,
        balanceAfter: newBalance,
        description,
        createdAt: now,
        updatedAt: now,
      });

      return success(entry);
    },

    async listLedger(query) {
      return success(await store.credits.listLedger(query));
    },
  };
}
