/**
 * Enterprise Certification Management — prerequisite service.
 */

import type {
  ICertificationManagementStore,
  IPrerequisiteService,
} from "@/types/certification-management";
import { CertificationErrorCode, PrerequisiteType } from "@/types/certification-management";

import { createPrerequisite } from "./factory/certification.factory";
import { createServiceError, failure, notFound, success } from "./utils/certification.utils";

export function createPrerequisiteService(
  store: ICertificationManagementStore
): IPrerequisiteService {
  const repo = store.prerequisites;

  return {
    async create(input) {
      const prerequisite = createPrerequisite(input);
      return repo.save(prerequisite);
    },

    async update(prerequisiteId, patch) {
      return repo.update(prerequisiteId, patch);
    },

    async getById(prerequisiteId) {
      const result = await repo.findById(prerequisiteId);
      if (!result.success) return result;
      if (!result.data || result.data.deletedAt) return notFound("Prerequisite", prerequisiteId);
      return success(result.data);
    },

    async listByCertification(certificationId) {
      return repo.findByCertification(certificationId);
    },

    async validateChain(certificationId) {
      const visited = new Set<string>();
      const stack = [certificationId];

      while (stack.length > 0) {
        const current = stack.pop()!;
        if (visited.has(current)) {
          return failure(
            createServiceError(
              CertificationErrorCode.PREREQUISITE_CYCLE,
              "Circular prerequisite dependency detected",
              { certificationId: current }
            )
          );
        }
        visited.add(current);

        const prereqs = await repo.findByCertification(current);
        if (!prereqs.success) return prereqs;

        for (const prereq of prereqs.data) {
          if (
            prereq.type === PrerequisiteType.CERTIFICATION &&
            prereq.requiredCertificationId
          ) {
            stack.push(prereq.requiredCertificationId);
          }
        }
      }

      return success(true);
    },
  };
}
