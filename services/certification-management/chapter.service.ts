/**
 * Enterprise Certification Management — chapter service.
 */

import type {
  ChapterQuery,
  ICertificationManagementStore,
  IChapterService,
} from "@/types/certification-management";

import { createChapter } from "./factory/certification.factory";
import { notFound, success } from "./utils/certification.utils";

export function createChapterService(
  store: ICertificationManagementStore
): IChapterService {
  const repo = store.chapters;

  return {
    async create(input) {
      const chapter = createChapter(input);
      return repo.save(chapter);
    },

    async update(chapterId, patch) {
      return repo.update(chapterId, patch);
    },

    async getById(chapterId) {
      const result = await repo.findById(chapterId);
      if (!result.success) return result;
      if (!result.data || result.data.deletedAt) return notFound("Chapter", chapterId);
      return success(result.data);
    },

    async listByCertification(certificationId) {
      return repo.findByCertification(certificationId);
    },

    async list(query: ChapterQuery) {
      return repo.search(query);
    },

    async reorder(certificationId, chapterIds) {
      const updates = chapterIds.map((id, index) =>
        repo.update(id, { sortOrder: index })
      );
      const results = await Promise.all(updates);
      const failed = results.find((r) => !r.success);
      if (failed && !failed.success) return failed;

      return repo.findByCertification(certificationId);
    },
  };
}
