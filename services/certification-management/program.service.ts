/**
 * Enterprise Certification Management — program service.
 */

import type {
  ICertificationManagementStore,
  IProgramService,
  ProgramQuery,
} from "@/types/certification-management";
import { CertificationStatus } from "@/types/certification-management";

import { createProgram } from "./factory/certification.factory";
import { notFound, success, validationFailed } from "./utils/certification.utils";

export function createProgramService(
  store: ICertificationManagementStore
): IProgramService {
  const repo = store.programs;

  return {
    async create(input) {
      const existing = await repo.findByCode(input.providerId, input.code);
      if (existing.success && existing.data) {
        return validationFailed(`Program code already exists: ${input.code}`);
      }
      const program = createProgram(input);
      return repo.save(program);
    },

    async update(programId, patch) {
      return repo.update(programId, patch);
    },

    async getById(programId) {
      const result = await repo.findById(programId);
      if (!result.success) return result;
      if (!result.data || result.data.deletedAt) {
        return notFound("Program", programId);
      }
      return success(result.data);
    },

    async list(query) {
      return repo.search(query);
    },

    async archive(programId) {
      return repo.update(programId, { status: CertificationStatus.ARCHIVED });
    },
  };
}
