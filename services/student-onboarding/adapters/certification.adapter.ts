/**
 * Student Onboarding — Certification Management adapter.
 */

import type { ICertificationOnboardingAdapter } from "@/types/student-onboarding";
import { certificationManagementService } from "@/services/certification-management";
import { createServiceError, success } from "../utils/onboarding.utils";
import { OnboardingErrorCode } from "@/types/student-onboarding";

export function createCertificationOnboardingAdapter(): ICertificationOnboardingAdapter {
  return {
    async getCertification(certificationId) {
      const result = await certificationManagementService.certification.getById(
        certificationId
      );
      if (!result.success) {
        return {
          success: false,
          error: createServiceError(
            OnboardingErrorCode.NOT_FOUND,
            result.error.message,
            { certificationId }
          ),
        };
      }
      return success(result.data);
    },

    async getExamVersion(versionId) {
      const result = await certificationManagementService.examVersion.getById(versionId);
      if (!result.success) {
        return {
          success: false,
          error: createServiceError(
            OnboardingErrorCode.NOT_FOUND,
            result.error.message,
            { versionId }
          ),
        };
      }
      return success(result.data);
    },

    async validateCertificationSelection(certificationId, versionId) {
      const certResult = await this.getCertification(certificationId);
      if (!certResult.success) return certResult;

      const versionResult = await this.getExamVersion(versionId);
      if (!versionResult.success) {
        return {
          success: false,
          error: createServiceError(
            OnboardingErrorCode.VALIDATION_FAILED,
            "Exam version not found",
            { versionId }
          ),
        };
      }

      if (versionResult.data.certificationId !== certificationId) {
        return {
          success: false,
          error: createServiceError(
            OnboardingErrorCode.VALIDATION_FAILED,
            "Exam version does not belong to selected certification",
            { certificationId, versionId }
          ),
        };
      }

      const title = certResult.data.title;
      const name =
        title.translations.en ??
        title.translations[title.defaultLocale] ??
        certResult.data.code ??
        certificationId;

      return success({ valid: true, certificationName: name });
    },
  };
}

export const certificationOnboardingAdapter = createCertificationOnboardingAdapter();
