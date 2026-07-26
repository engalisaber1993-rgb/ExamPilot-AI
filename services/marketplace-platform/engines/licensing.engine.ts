/**
 * Enterprise Marketplace Platform — licensing engine.
 */

import type {
  ILicensingEngine,
  MarketplaceLicense,
  MarketplaceProduct,
} from "@/types/marketplace-platform";
import {
  MarketplaceErrorCode,
  MarketplaceLicenseType,
  ProductVisibility,
} from "@/types/marketplace-platform";

import { generateLicenseKey, success, failure } from "../utils/marketplace.utils";
import { resolveLicenseTypeFromVisibility } from "../factory/marketplace.factory";

export function createLicensingEngine(): ILicensingEngine {
  return {
    generateLicenseKey() {
      return generateLicenseKey();
    },

    resolveLicenseType(product) {
      return resolveLicenseTypeFromVisibility(product.visibility);
    },

    validateActivation(license) {
      if (!license.isActive) {
        return failure({
          code: MarketplaceErrorCode.LICENSE_REVOKED,
          message: "License is not active",
        });
      }
      if (license.expiresAt && new Date(license.expiresAt) < new Date()) {
        return failure({
          code: MarketplaceErrorCode.LICENSE_EXPIRED,
          message: "License has expired",
        });
      }
      if (license.activatedSeats >= license.seatLimit) {
        return failure({
          code: MarketplaceErrorCode.VALIDATION_FAILED,
          message: "Seat limit exceeded",
        });
      }
      return success(undefined as void);
    },

    computeSeatLimit(product) {
      switch (product.visibility) {
        case ProductVisibility.ENTERPRISE_LICENSE:
          return 100;
        case ProductVisibility.SUBSCRIPTION:
          return 5;
        default:
          return 1;
      }
    },
  };
}

export { MarketplaceLicenseType };
