/**
 * Enterprise Certification Management — language service.
 */

import type {
  ICertificationManagementStore,
  ILanguageService,
} from "@/types/certification-management";

import { createLanguage } from "./factory/certification.factory";
import { notFound, success } from "./utils/certification.utils";

export function createLanguageService(
  store: ICertificationManagementStore
): ILanguageService {
  const repo = store.languages;

  return {
    async register(input) {
      const existing = await repo.findByCode(input.code);
      if (existing.success && existing.data) {
        return success(existing.data);
      }
      const language = createLanguage(input);
      return repo.save(language);
    },

    async update(languageId, patch) {
      return repo.update(languageId, patch);
    },

    async getByCode(code) {
      const result = await repo.findByCode(code);
      if (!result.success) return result;
      if (!result.data) return notFound("Language", code);
      return success(result.data);
    },

    async listActive() {
      const result = await repo.findAll();
      if (!result.success) return result;
      return success(result.data.filter((l) => l.isActive));
    },

    async listAll() {
      return repo.findAll();
    },
  };
}
