/**
 * Enterprise Certification Management — learning outcome service.
 */

import type {
  ICertificationManagementStore,
  ILearningOutcomeService,
  LearningOutcomeQuery,
} from "@/types/certification-management";

import { createLearningOutcome } from "./factory/certification.factory";
import { notFound, success } from "./utils/certification.utils";

export function createLearningOutcomeService(
  store: ICertificationManagementStore
): ILearningOutcomeService {
  const repo = store.learningOutcomes;

  return {
    async create(input) {
      const outcome = createLearningOutcome(input);
      return repo.save(outcome);
    },

    async update(outcomeId, patch) {
      return repo.update(outcomeId, patch);
    },

    async getById(outcomeId) {
      const result = await repo.findById(outcomeId);
      if (!result.success) return result;
      if (!result.data || result.data.deletedAt) return notFound("Learning outcome", outcomeId);
      return success(result.data);
    },

    async listByCertification(certificationId) {
      return repo.findByCertification(certificationId);
    },

    async list(query: LearningOutcomeQuery) {
      return repo.search(query);
    },
  };
}
