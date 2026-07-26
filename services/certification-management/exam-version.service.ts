/**
 * Enterprise Certification Management — exam version service.
 */

import type {
  ExamVersionQuery,
  ICertificationManagementStore,
  IExamVersionService,
} from "@/types/certification-management";

import { createExamVersion } from "./factory/certification.factory";
import { notFound, success } from "./utils/certification.utils";

export function createExamVersionService(
  store: ICertificationManagementStore
): IExamVersionService {
  const repo = store.examVersions;

  return {
    async create(input) {
      const version = createExamVersion(input);
      return repo.save(version);
    },

    async update(versionId, patch) {
      return repo.update(versionId, patch);
    },

    async getById(versionId) {
      const result = await repo.findById(versionId);
      if (!result.success) return result;
      if (!result.data || result.data.deletedAt) return notFound("Exam version", versionId);
      return success(result.data);
    },

    async getCurrent(certificationId) {
      return repo.findCurrent(certificationId);
    },

    async list(query: ExamVersionQuery) {
      return repo.search(query);
    },

    async setCurrent(versionId) {
      const versionResult = await repo.findById(versionId);
      if (!versionResult.success) return versionResult;
      if (!versionResult.data) return notFound("Exam version", versionId);

      const existing = await repo.findByCertification(versionResult.data.certificationId);
      if (existing.success) {
        for (const version of existing.data) {
          if (version.isCurrent && version.id !== versionId) {
            await repo.update(version.id, { isCurrent: false });
          }
        }
      }

      return repo.update(versionId, { isCurrent: true });
    },
  };
}
