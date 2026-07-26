/**
 * Marketplace certification adapter — consumes certification management without modifying it.
 */

import type { ICertificationManagementService } from "@/types/certification-management";
import type { IMarketplaceCertificationAdapter } from "@/types/marketplace-platform";
import { MarketplaceErrorCode } from "@/types/marketplace-platform";

import { failure, success } from "../utils/marketplace.utils";

export function createMarketplaceCertificationAdapter(
  certificationService?: ICertificationManagementService
): IMarketplaceCertificationAdapter {
  return {
    async validateCertificationIds(ids) {
      if (!certificationService || ids.length === 0) {
        return success(undefined as void);
      }

      for (const id of ids) {
        const result = await certificationService.certification.getById(id);
        if (!result.success) {
          return failure({
            code: MarketplaceErrorCode.VALIDATION_FAILED,
            message: `Invalid certification ID: ${id}`,
          });
        }
      }

      return success(undefined as void);
    },

    async getOfficialProviderIds(certificationId) {
      if (!certificationService) return success([]);

      const cert = await certificationService.certification.getById(certificationId);
      if (!cert.success || !cert.data) return success([]);

      return success([cert.data.providerId]);
    },
  };
}
