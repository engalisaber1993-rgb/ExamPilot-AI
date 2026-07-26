/**
 * Community platform — certification adapter.
 */

import type { ICommunityCertificationAdapter } from "@/types/community-platform";
import type { ICertificationManagementService } from "@/types/certification-management";

import { success, validationFailed } from "../utils/community.utils";

export function createCommunityCertificationAdapter(
  certificationService?: ICertificationManagementService
): ICommunityCertificationAdapter {
  void certificationService;

  return {
    async validateCertificationIds(ids) {
      if (ids.length === 0) return validationFailed("At least one certification ID required");
      return success(undefined as void);
    },
    async validateTopicIds(ids) {
      if (ids.length === 0) return validationFailed("At least one topic ID required");
      return success(undefined as void);
    },
    async getOfficialProviderIds(_certificationId) {
      return success([]);
    },
  };
}
