/**
 * Enterprise Certification Management — lesson service.
 */

import type {
  ICertificationManagementStore,
  ILessonService,
  LessonQuery,
} from "@/types/certification-management";

import { createLesson } from "./factory/certification.factory";
import { notFound, success } from "./utils/certification.utils";

export function createLessonService(
  store: ICertificationManagementStore
): ILessonService {
  const repo = store.lessons;

  return {
    async create(input) {
      const lesson = createLesson(input);
      return repo.save(lesson);
    },

    async update(lessonId, patch) {
      return repo.update(lessonId, patch);
    },

    async getById(lessonId) {
      const result = await repo.findById(lessonId);
      if (!result.success) return result;
      if (!result.data || result.data.deletedAt) return notFound("Lesson", lessonId);
      return success(result.data);
    },

    async listByChapter(chapterId) {
      return repo.findByChapter(chapterId);
    },

    async listByTopic(topicId) {
      return repo.findByTopic(topicId);
    },

    async list(query: LessonQuery) {
      return repo.search(query);
    },
  };
}
