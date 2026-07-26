/**
 * Enterprise Billing Platform — usage metering engine.
 */

import type {
  IUsageMeteringEngine,
  UsageRecord,
  UsageSummary,
} from "@/types/billing-platform";
import { BillingErrorCode } from "@/types/billing-platform";

import { createServiceError, failure, success } from "../utils/billing.utils";

export function createUsageMeteringEngine(): IUsageMeteringEngine {
  return {
    checkLimit(summary, unit, quantity) {
      const current = summary.usage[unit] ?? 0;
      const limit = summary.limits[unit];

      if (limit !== undefined && current + quantity > limit) {
        return failure(
          createServiceError(
            BillingErrorCode.USAGE_LIMIT_EXCEEDED,
            `Usage limit exceeded for ${unit}: ${current + quantity}/${limit}`
          )
        );
      }

      return success(undefined);
    },

    aggregateUsage(records) {
      const usage: Partial<Record<UsageRecord["unit"], number>> = {};

      for (const record of records) {
        usage[record.unit] = (usage[record.unit] ?? 0) + record.quantity;
      }

      return usage;
    },
  };
}
