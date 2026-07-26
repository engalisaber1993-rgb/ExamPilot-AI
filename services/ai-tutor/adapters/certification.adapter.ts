/**
 * Enterprise AI Tutor Platform — Certification Management adapter.
 * Consumes Certification Management without modifying it.
 */

import type { ICertificationTutorAdapter } from "@/types/ai-tutor";
import { certificationManagementService } from "@/services/certification-management";
import { createServiceError, resolveLocalizedText, success } from "../utils/tutor.utils";
import { TutorErrorCode } from "@/types/ai-tutor";

export function createCertificationTutorAdapter(): ICertificationTutorAdapter {
  return {
    async getCertification(certificationId) {
      const result = await certificationManagementService.certification.getById(
        certificationId
      );
      if (!result.success) {
        return {
          success: false,
          error: createServiceError(
            TutorErrorCode.CERTIFICATION_NOT_FOUND,
            result.error.message,
            { certificationId }
          ),
        };
      }
      return success(result.data);
    },

    async getHierarchy(certificationId) {
      const result = await certificationManagementService.certification.getHierarchy(
        certificationId
      );
      if (!result.success) {
        return {
          success: false,
          error: createServiceError(
            TutorErrorCode.CERTIFICATION_NOT_FOUND,
            result.error.message,
            { certificationId }
          ),
        };
      }
      return success(result.data);
    },

    async getDomain(domainId) {
      const result = await certificationManagementService.domain.getById(domainId);
      if (!result.success) {
        return {
          success: false,
          error: createServiceError(TutorErrorCode.NOT_FOUND, result.error.message, {
            domainId,
          }),
        };
      }
      return success(result.data);
    },

    async getTopic(topicId) {
      const result = await certificationManagementService.topic.getById(topicId);
      if (!result.success) {
        return {
          success: false,
          error: createServiceError(TutorErrorCode.NOT_FOUND, result.error.message, {
            topicId,
          }),
        };
      }
      return success(result.data);
    },

    async resolveBlueprintForTopic(certificationId, topicId) {
      const hierarchyResult = await this.getHierarchy(certificationId);
      if (!hierarchyResult.success) return hierarchyResult;

      const { examBlueprints } = hierarchyResult.data;
      const blueprint = examBlueprints.find((bp) =>
        bp.sections.some((section) => section.topicId === topicId)
      );

      return success(blueprint ?? null);
    },

    async resolveLearningOutcome(certificationId, topicId) {
      const result = await certificationManagementService.learningOutcome.list({
        certificationId,
        topicId,
        pageSize: 1,
      });
      if (!result.success) {
        return {
          success: false,
          error: createServiceError(TutorErrorCode.NOT_FOUND, result.error.message, {
            certificationId,
            topicId,
          }),
        };
      }
      const outcome = result.data.items[0] ?? null;
      return success(outcome);
    },

    resolveLocalizedText(content, locale) {
      return resolveLocalizedText(content, locale);
    },
  };
}

export const certificationTutorAdapter = createCertificationTutorAdapter();
