/**
 * Enterprise Certification Management — certification service.
 */

import type {
  CertificationQuery,
  ICertificationManagementStore,
  ICertificationService,
} from "@/types/certification-management";
import { CertificationStatus } from "@/types/certification-management";

import { createCertification } from "./factory/certification.factory";
import {
  buildCertificationHierarchy,
  collectIntegrationRefs,
  computeContentStats,
} from "./models/hierarchy.model";
import { notFound, success, validationFailed } from "./utils/certification.utils";

export function createCertificationService(
  store: ICertificationManagementStore
): ICertificationService {
  const repo = store.certifications;

  return {
    async create(input) {
      const byCode = await repo.findByCode(input.code);
      if (byCode.success && byCode.data) {
        return validationFailed(`Certification code already exists: ${input.code}`);
      }
      const certification = createCertification(input);
      return repo.save(certification);
    },

    async update(certificationId, patch) {
      return repo.update(certificationId, patch);
    },

    async getById(certificationId) {
      const result = await repo.findById(certificationId);
      if (!result.success) return result;
      if (!result.data || result.data.deletedAt) {
        return notFound("Certification", certificationId);
      }
      return success(result.data);
    },

    async getByCode(code) {
      const result = await repo.findByCode(code);
      if (!result.success) return result;
      if (!result.data) return notFound("Certification", code);
      return success(result.data);
    },

    async getBySlug(slug) {
      const result = await repo.findBySlug(slug);
      if (!result.success) return result;
      if (!result.data) return notFound("Certification", slug);
      return success(result.data);
    },

    async list(query: CertificationQuery = {}) {
      return repo.search(query);
    },

    async search(term) {
      const result = await repo.search({ search: term, pageSize: 50 });
      if (!result.success) return result;

      const enriched = await Promise.all(
        result.data.items.map(async (cert) => {
          const providerResult = await store.providers.findById(cert.providerId);
          const providerName = providerResult.success && providerResult.data
            ? providerResult.data.name
            : "Unknown";

          return {
            certificationId: cert.id,
            title: cert.title.translations[cert.title.defaultLocale] ?? cert.code,
            code: cert.code,
            providerName,
            relevanceScore: 1,
          };
        })
      );

      return success(enriched);
    },

    async publish(certificationId) {
      return repo.update(certificationId, { status: CertificationStatus.PUBLISHED });
    },

    async deprecate(certificationId) {
      return repo.update(certificationId, { status: CertificationStatus.DEPRECATED });
    },

    async getHierarchy(certificationId) {
      const hierarchy = await buildCertificationHierarchy(store, certificationId);
      if (!hierarchy) return notFound("Certification", certificationId);
      return success(hierarchy);
    },

    async getContentStats(certificationId) {
      const hierarchy = await buildCertificationHierarchy(store, certificationId);
      if (!hierarchy) return notFound("Certification", certificationId);
      return success(computeContentStats(certificationId, hierarchy));
    },

    async getIntegrationRefs(certificationId) {
      const hierarchy = await buildCertificationHierarchy(store, certificationId);
      if (!hierarchy) return notFound("Certification", certificationId);
      return success(collectIntegrationRefs(certificationId, hierarchy));
    },
  };
}
