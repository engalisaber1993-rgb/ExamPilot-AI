/**
 * Enterprise Certification Management — exam blueprint service.
 */

import type {
  ExamBlueprintQuery,
  ICertificationManagementStore,
  IExamBlueprintService,
} from "@/types/certification-management";

import { createExamBlueprint } from "./factory/certification.factory";
import { notFound, success } from "./utils/certification.utils";

export function createExamBlueprintService(
  store: ICertificationManagementStore
): IExamBlueprintService {
  const repo = store.examBlueprints;

  return {
    async create(input) {
      const blueprint = createExamBlueprint(input);
      return repo.save(blueprint);
    },

    async update(blueprintId, patch) {
      return repo.update(blueprintId, patch);
    },

    async getById(blueprintId) {
      const result = await repo.findById(blueprintId);
      if (!result.success) return result;
      if (!result.data || result.data.deletedAt) return notFound("Exam blueprint", blueprintId);
      return success(result.data);
    },

    async getOfficial(certificationId) {
      return repo.findOfficial(certificationId);
    },

    async list(query: ExamBlueprintQuery) {
      return repo.search(query);
    },
  };
}
