/**
 * Enterprise Certification Management — provider service.
 */

import type {
  ICertificationManagementStore,
  IProviderService,
  Provider,
  ProviderQuery,
} from "@/types/certification-management";
import { CertificationStatus } from "@/types/certification-management";

import { createProvider } from "./factory/certification.factory";
import { notFound, success, validationFailed } from "./utils/certification.utils";

export function createProviderService(
  store: ICertificationManagementStore
): IProviderService {
  const repo = store.providers;

  return {
    async create(input) {
      const existing = await repo.findByCode(input.code);
      if (existing.success && existing.data) {
        return validationFailed(`Provider code already exists: ${input.code}`);
      }
      const provider = createProvider(input);
      return repo.save(provider);
    },

    async update(providerId, patch) {
      return repo.update(providerId, patch);
    },

    async getById(providerId) {
      const result = await repo.findById(providerId);
      if (!result.success) return result;
      if (!result.data || result.data.deletedAt) {
        return notFound("Provider", providerId);
      }
      return success(result.data);
    },

    async getByCode(code) {
      const result = await repo.findByCode(code);
      if (!result.success) return result;
      if (!result.data) return notFound("Provider", code);
      return success(result.data);
    },

    async list(query = {}) {
      return repo.search(query);
    },

    async archive(providerId) {
      return repo.update(providerId, { status: CertificationStatus.ARCHIVED });
    },
  };
}
