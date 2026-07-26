/**
 * Enterprise Marketplace Platform — revenue sharing engine.
 */

import type {
  IRevenueSharingEngine,
  Money,
  RevenueShareSplit,
} from "@/types/marketplace-platform";

import { createMoney } from "../utils/marketplace.utils";

export function createRevenueSharingEngine(
  platformFeePercentage = 15
): IRevenueSharingEngine {
  return {
    computePlatformFee(gross, sellerSharePercentage) {
      const platformRate = (100 - sellerSharePercentage) / 100;
      const effectiveRate = Math.max(platformRate, platformFeePercentage / 100);
      return createMoney(
        Math.round(gross.amount * effectiveRate * 100) / 100,
        gross.currency
      );
    },

    computeSplits(gross, sellerId, sellerSharePercentage) {
      const platformFee = this.computePlatformFee(gross, sellerSharePercentage);
      const sellerAmount = gross.amount - platformFee.amount;

      const splits: RevenueShareSplit[] = [
        {
          sellerId,
          percentage: sellerSharePercentage,
          role: "creator",
        },
        {
          sellerId: "platform",
          percentage: 100 - sellerSharePercentage,
          role: "platform",
        },
      ];

      void sellerAmount;
      return splits;
    },

    computeNet(gross, platformFee) {
      return createMoney(
        Math.max(0, gross.amount - platformFee.amount),
        gross.currency
      );
    },
  };
}
