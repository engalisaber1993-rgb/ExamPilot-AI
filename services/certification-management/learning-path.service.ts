/**
 * Enterprise Certification Management — learning path service.
 */

import type {
  ICertificationManagementStore,
  ILearningPathService,
  LearningPathQuery,
} from "@/types/certification-management";

import { createLearningPath } from "./factory/certification.factory";
import { notFound, success } from "./utils/certification.utils";

export function createLearningPathService(
  store: ICertificationManagementStore
): ILearningPathService {
  const repo = store.learningPaths;

  return {
    async create(input) {
      const path = createLearningPath(input);
      return repo.save(path);
    },

    async update(pathId, patch) {
      return repo.update(pathId, patch);
    },

    async getById(pathId) {
      const result = await repo.findById(pathId);
      if (!result.success) return result;
      if (!result.data || result.data.deletedAt) return notFound("Learning path", pathId);
      return success(result.data);
    },

    async getDefault(certificationId) {
      return repo.findDefault(certificationId);
    },

    async list(query: LearningPathQuery) {
      return repo.search(query);
    },

    async setDefault(pathId) {
      const pathResult = await repo.findById(pathId);
      if (!pathResult.success) return pathResult;
      if (!pathResult.data) return notFound("Learning path", pathId);

      const existing = await repo.findByCertification(pathResult.data.certificationId);
      if (existing.success) {
        for (const path of existing.data) {
          if (path.isDefault && path.id !== pathId) {
            await repo.update(path.id, { isDefault: false });
          }
        }
      }

      return repo.update(pathId, { isDefault: true });
    },
  };
}
