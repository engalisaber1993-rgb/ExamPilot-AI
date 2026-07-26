/**
 * Marketplace billing adapter — consumes billing platform without modifying it.
 */

import type { IBillingPlatformService } from "@/types/billing-platform";
import type {
  IMarketplaceBillingAdapter,
  MarketplaceProduct,
  MarketplaceServiceResult,
} from "@/types/marketplace-platform";
import { MarketplaceErrorCode } from "@/types/marketplace-platform";

import { generateEntityId, generateLicenseKey, success, failure } from "../utils/marketplace.utils";

export function createMarketplaceBillingAdapter(
  billing?: IBillingPlatformService
): IMarketplaceBillingAdapter {
  return {
    async recordPurchase(userId, product, organizationId) {
      if (!billing) {
        return success({
          purchaseId: generateEntityId(),
          billingPurchaseId: undefined,
        });
      }

      const customerResult = await billing.customer.getByUserId(userId);
      if (!customerResult.success || !customerResult.data) {
        return failure({
          code: MarketplaceErrorCode.ADAPTER_ERROR,
          message: "Billing customer not found",
        });
      }

      const record = await billing.purchaseHistory.record({
        customerId: customerResult.data.id,
        type: "one_time",
        description: product.title,
        amount: product.price,
        purchasedAt: new Date().toISOString(),
      });

      if (!record.success) {
        return failure({
          code: MarketplaceErrorCode.ADAPTER_ERROR,
          message: record.error.message,
        });
      }

      return success({
        purchaseId: generateEntityId(),
        billingPurchaseId: record.data.id,
      });
    },

    async issueLicense(userId, product, organizationId) {
      if (!billing) {
        return success({
          licenseId: generateEntityId(),
          licenseKey: generateLicenseKey(),
        });
      }

      const customerResult = await billing.customer.getByUserId(userId);
      if (!customerResult.success || !customerResult.data) {
        return failure({
          code: MarketplaceErrorCode.ADAPTER_ERROR,
          message: "Billing customer not found",
        });
      }

      const subscription = await billing.subscription.getByCustomerId(customerResult.data.id);
      if (!subscription.success || !subscription.data) {
        return success({
          licenseId: generateEntityId(),
          licenseKey: generateLicenseKey(),
        });
      }

      const licenseResult = await billing.license.issue(
        customerResult.data.id,
        subscription.data.id
      );

      if (!licenseResult.success) {
        return failure({
          code: MarketplaceErrorCode.ADAPTER_ERROR,
          message: licenseResult.error.message,
        });
      }

      void organizationId;
      void product;

      return success({
        licenseId: licenseResult.data.id,
        billingLicenseId: licenseResult.data.id,
        licenseKey: licenseResult.data.key,
      });
    },

    async getPurchaseHistory(userId) {
      if (!billing) return success([]);

      const customerResult = await billing.customer.getByUserId(userId);
      if (!customerResult.success || !customerResult.data) {
        return success([]);
      }

      const history = await billing.purchaseHistory.list({
        customerId: customerResult.data.id,
      });

      if (!history.success) {
        return failure({
          code: MarketplaceErrorCode.ADAPTER_ERROR,
          message: history.error.message,
        });
      }

      return success(history.data.items.map((item) => item.id));
    },
  };
}
