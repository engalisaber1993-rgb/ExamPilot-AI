/**
 * Enterprise Certification Management — domain service.
 */

import type {
  DomainQuery,
  ICertificationManagementStore,
  IDomainService,
} from "@/types/certification-management";

import { createDomain } from "./factory/certification.factory";
import { notFound, success } from "./utils/certification.utils";

export function createDomainService(
  store: ICertificationManagementStore
): IDomainService {
  const repo = store.domains;

  return {
    async create(input) {
      const domain = createDomain(input);
      return repo.save(domain);
    },

    async update(domainId, patch) {
      return repo.update(domainId, patch);
    },

    async getById(domainId) {
      const result = await repo.findById(domainId);
      if (!result.success) return result;
      if (!result.data || result.data.deletedAt) return notFound("Domain", domainId);
      return success(result.data);
    },

    async listByCertification(certificationId) {
      return repo.findByCertification(certificationId);
    },

    async list(query: DomainQuery) {
      return repo.search(query);
    },

    async reorder(certificationId, domainIds) {
      const updates = domainIds.map((id, index) =>
        repo.update(id, { sortOrder: index })
      );
      const results = await Promise.all(updates);
      const failed = results.find((r) => !r.success);
      if (failed && !failed.success) return failed;

      return repo.findByCertification(certificationId);
    },
  };
}
