/**
 * Enterprise Billing Platform — affiliate service.
 */

import type { IBillingStore, IAffiliateService } from "@/types/billing-platform";
import { CommissionModel, CurrencyCode } from "@/types/billing-platform";

import {
  createMoney,
  generateEntityId,
  notFound,
  nowIso,
  success,
  zeroMoney,
} from "../utils/billing.utils";

export function createAffiliateService(store: IBillingStore): IAffiliateService {
  return {
    async register(userId, code) {
      const now = nowIso();
      const affiliate = await store.affiliates.save({
        id: generateEntityId(),
        userId,
        code,
        commissionModel: CommissionModel.PERCENTAGE,
        commissionRate: 0.1,
        totalEarnings: zeroMoney(CurrencyCode.USD),
        pendingPayout: zeroMoney(CurrencyCode.USD),
        isActive: true,
        createdAt: now,
        updatedAt: now,
      });
      return success(affiliate);
    },

    async recordCommission(affiliateId, paymentId, referredCustomerId) {
      const affiliate = await store.affiliates.findById(affiliateId);
      if (!affiliate) return notFound("Affiliate", affiliateId);

      const payment = await store.payments.findById(paymentId);
      if (!payment) return notFound("Payment", paymentId);

      const commissionAmount = createMoney(
        payment.amount.amount * affiliate.commissionRate,
        payment.amount.currency
      );

      const now = nowIso();
      const commission = await store.affiliates.saveCommission({
        id: generateEntityId(),
        affiliateId,
        referredCustomerId,
        paymentId,
        amount: commissionAmount,
        status: "pending",
        createdAt: now,
        updatedAt: now,
      });

      await store.affiliates.save({
        ...affiliate,
        pendingPayout: createMoney(
          affiliate.pendingPayout.amount + commissionAmount.amount,
          commissionAmount.currency
        ),
        updatedAt: nowIso(),
      });

      return success(commission);
    },

    async list(query) {
      return success(await store.affiliates.list(query));
    },
  };
}
