/**
 * Enterprise Certification Management — in-memory composite store.
 * Replace with Prisma-backed persistence in production.
 */

import type {
  Certification,
  CertificationQuery,
  Chapter,
  ChapterQuery,
  Domain,
  DomainQuery,
  ExamBlueprint,
  ExamBlueprintQuery,
  ExamVersion,
  ExamVersionQuery,
  ICertificationManagementStore,
  Language,
  LearningOutcome,
  LearningOutcomeQuery,
  LearningPath,
  LearningPathQuery,
  Lesson,
  LessonQuery,
  PaginatedResult,
  Prerequisite,
  PrerequisiteQuery,
  Program,
  ProgramQuery,
  Provider,
  ProviderQuery,
  Topic,
  TopicQuery,
} from "@/types/certification-management";
import type { CertificationServiceResult } from "@/types/certification-management";
import { CertificationErrorCode } from "@/types/certification-management";

import { createDefaultLanguages } from "../factory/certification.factory";
import {
  applySort,
  createServiceError,
  failure,
  matchesSearch,
  nowIso,
  paginate,
  success,
} from "../utils/certification.utils";

type StoreMaps = {
  providers: Map<string, Provider>;
  programs: Map<string, Program>;
  certifications: Map<string, Certification>;
  domains: Map<string, Domain>;
  topics: Map<string, Topic>;
  chapters: Map<string, Chapter>;
  lessons: Map<string, Lesson>;
  learningPaths: Map<string, LearningPath>;
  examBlueprints: Map<string, ExamBlueprint>;
  examVersions: Map<string, ExamVersion>;
  languages: Map<string, Language>;
  prerequisites: Map<string, Prerequisite>;
  learningOutcomes: Map<string, LearningOutcome>;
};

function createStoreMaps(): StoreMaps {
  const languages = new Map<string, Language>();
  for (const lang of createDefaultLanguages()) {
    languages.set(lang.id, lang);
  }

  return {
    providers: new Map(),
    programs: new Map(),
    certifications: new Map(),
    domains: new Map(),
    topics: new Map(),
    chapters: new Map(),
    lessons: new Map(),
    learningPaths: new Map(),
    examBlueprints: new Map(),
    examVersions: new Map(),
    languages,
    prerequisites: new Map(),
    learningOutcomes: new Map(),
  };
}

function filterByStatus<T extends { status?: string; deletedAt?: string | null }>(
  items: T[],
  status?: string | string[]
): T[] {
  const active = items.filter((item) => !item.deletedAt);
  if (!status) return active;
  const statuses = Array.isArray(status) ? status : [status];
  return active.filter((item) => item.status && statuses.includes(item.status));
}

function filterBySearch<T>(
  items: T[],
  search: string | undefined,
  fields: Array<(item: T) => string | undefined>
): T[] {
  if (!search) return items;
  return items.filter((item) =>
    fields.some((field) => matchesSearch(field(item), search))
  );
}

function softDelete<T extends { deletedAt?: string | null; updatedAt: string }>(
  map: Map<string, T>,
  id: string,
  label: string
): CertificationServiceResult<void> {
  const existing = map.get(id);
  if (!existing) {
    return failure(createServiceError(CertificationErrorCode.NOT_FOUND, `${label} not found: ${id}`));
  }
  map.set(id, { ...existing, deletedAt: nowIso(), updatedAt: nowIso() });
  return success(undefined);
}

export function createInMemoryCertificationManagementStore(
  initial?: Partial<StoreMaps>
): ICertificationManagementStore {
  const maps = createStoreMaps();

  if (initial) {
    for (const [key, source] of Object.entries(initial) as Array<[keyof StoreMaps, Map<string, unknown>]>) {
      if (source) {
        for (const [id, value] of source) {
          maps[key].set(id, value as never);
        }
      }
    }
  }

  return {
    providers: {
      async save(provider) {
        maps.providers.set(provider.id, provider);
        return success(provider);
      },
      async update(providerId, patch) {
        const existing = maps.providers.get(providerId);
        if (!existing) return failure(createServiceError(CertificationErrorCode.NOT_FOUND, `Provider not found: ${providerId}`));
        const updated = { ...existing, ...patch, updatedAt: nowIso() };
        maps.providers.set(providerId, updated);
        return success(updated);
      },
      async findById(providerId) {
        return success(maps.providers.get(providerId) ?? null);
      },
      async findByCode(code) {
        const match = [...maps.providers.values()].find(
          (p) => p.code.toLowerCase() === code.toLowerCase() && !p.deletedAt
        );
        return success(match ?? null);
      },
      async search(query: ProviderQuery) {
        let items = filterByStatus([...maps.providers.values()], query.status);
        items = filterBySearch(items, query.search, [(p) => p.name, (p) => p.code]);
        if (query.type) {
          const types = Array.isArray(query.type) ? query.type : [query.type];
          items = items.filter((p) => types.includes(p.type));
        }
        items = applySort(items, query.sortBy, query.sortDirection);
        return success(paginate(items, query));
      },
      async delete(providerId) {
        return softDelete(maps.providers, providerId, "Provider");
      },
    },

    programs: {
      async save(program) {
        maps.programs.set(program.id, program);
        return success(program);
      },
      async update(programId, patch) {
        const existing = maps.programs.get(programId);
        if (!existing) return failure(createServiceError(CertificationErrorCode.NOT_FOUND, `Program not found: ${programId}`));
        const updated = { ...existing, ...patch, updatedAt: nowIso() };
        maps.programs.set(programId, updated);
        return success(updated);
      },
      async findById(programId) {
        return success(maps.programs.get(programId) ?? null);
      },
      async findByCode(providerId, code) {
        const match = [...maps.programs.values()].find(
          (p) => p.providerId === providerId && p.code.toLowerCase() === code.toLowerCase() && !p.deletedAt
        );
        return success(match ?? null);
      },
      async search(query: ProgramQuery) {
        let items = filterByStatus([...maps.programs.values()], query.status);
        if (query.providerId) items = items.filter((p) => p.providerId === query.providerId);
        if (query.certificationId) items = items.filter((p) => p.certificationId === query.certificationId);
        items = filterBySearch(items, query.search, [
          (p) => p.code,
          (p) => p.name.translations[p.name.defaultLocale],
        ]);
        items = applySort(items, query.sortBy, query.sortDirection);
        return success(paginate(items, query));
      },
      async delete(programId) {
        return softDelete(maps.programs, programId, "Program");
      },
    },

    certifications: {
      async save(certification) {
        maps.certifications.set(certification.id, certification);
        return success(certification);
      },
      async update(certificationId, patch) {
        const existing = maps.certifications.get(certificationId);
        if (!existing) return failure(createServiceError(CertificationErrorCode.NOT_FOUND, `Certification not found: ${certificationId}`));
        const updated = { ...existing, ...patch, updatedAt: nowIso() };
        maps.certifications.set(certificationId, updated);
        return success(updated);
      },
      async findById(certificationId) {
        return success(maps.certifications.get(certificationId) ?? null);
      },
      async findByCode(code) {
        const match = [...maps.certifications.values()].find(
          (c) => c.code.toLowerCase() === code.toLowerCase() && !c.deletedAt
        );
        return success(match ?? null);
      },
      async findBySlug(slug) {
        const match = [...maps.certifications.values()].find((c) => c.slug === slug && !c.deletedAt);
        return success(match ?? null);
      },
      async search(query: CertificationQuery) {
        let items = filterByStatus([...maps.certifications.values()], query.status);
        if (query.providerId) items = items.filter((c) => c.providerId === query.providerId);
        if (query.programId) items = items.filter((c) => c.programId === query.programId);
        if (query.difficulty) {
          const levels = Array.isArray(query.difficulty) ? query.difficulty : [query.difficulty];
          items = items.filter((c) => levels.includes(c.difficulty));
        }
        if (query.language) items = items.filter((c) => c.languages.includes(query.language!));
        if (query.tags?.length) items = items.filter((c) => query.tags!.some((t) => c.tags.includes(t)));
        items = filterBySearch(items, query.search, [
          (c) => c.code,
          (c) => c.slug,
          (c) => c.title.translations[c.title.defaultLocale],
        ]);
        items = applySort(items, query.sortBy, query.sortDirection);
        return success(paginate(items, query));
      },
      async delete(certificationId) {
        return softDelete(maps.certifications, certificationId, "Certification");
      },
    },

    domains: {
      async save(domain) {
        maps.domains.set(domain.id, domain);
        return success(domain);
      },
      async update(domainId, patch) {
        const existing = maps.domains.get(domainId);
        if (!existing) return failure(createServiceError(CertificationErrorCode.NOT_FOUND, `Domain not found: ${domainId}`));
        const updated = { ...existing, ...patch, updatedAt: nowIso() };
        maps.domains.set(domainId, updated);
        return success(updated);
      },
      async findById(domainId) {
        return success(maps.domains.get(domainId) ?? null);
      },
      async findByCertification(certificationId) {
        const items = [...maps.domains.values()]
          .filter((d) => d.certificationId === certificationId && !d.deletedAt)
          .sort((a, b) => a.sortOrder - b.sortOrder);
        return success(items);
      },
      async search(query: DomainQuery) {
        let items = [...maps.domains.values()].filter(
          (d) => d.certificationId === query.certificationId && !d.deletedAt
        );
        items = filterByStatus(items, query.status);
        items = applySort(items, query.sortBy ?? "sortOrder", query.sortDirection);
        return success(paginate(items, query));
      },
      async delete(domainId) {
        return softDelete(maps.domains, domainId, "Domain");
      },
    },

    topics: {
      async save(topic) {
        maps.topics.set(topic.id, topic);
        return success(topic);
      },
      async update(topicId, patch) {
        const existing = maps.topics.get(topicId);
        if (!existing) return failure(createServiceError(CertificationErrorCode.NOT_FOUND, `Topic not found: ${topicId}`));
        const updated = { ...existing, ...patch, updatedAt: nowIso() };
        maps.topics.set(topicId, updated);
        return success(updated);
      },
      async findById(topicId) {
        return success(maps.topics.get(topicId) ?? null);
      },
      async findByDomain(domainId) {
        const items = [...maps.topics.values()]
          .filter((t) => t.domainId === domainId && !t.deletedAt)
          .sort((a, b) => a.sortOrder - b.sortOrder);
        return success(items);
      },
      async findByCertification(certificationId) {
        const items = [...maps.topics.values()]
          .filter((t) => t.certificationId === certificationId && !t.deletedAt)
          .sort((a, b) => a.sortOrder - b.sortOrder);
        return success(items);
      },
      async search(query: TopicQuery) {
        let items = [...maps.topics.values()].filter((t) => !t.deletedAt);
        if (query.certificationId) items = items.filter((t) => t.certificationId === query.certificationId);
        if (query.domainId) items = items.filter((t) => t.domainId === query.domainId);
        items = filterByStatus(items, query.status);
        items = applySort(items, query.sortBy ?? "sortOrder", query.sortDirection);
        return success(paginate(items, query));
      },
      async delete(topicId) {
        return softDelete(maps.topics, topicId, "Topic");
      },
    },

    chapters: {
      async save(chapter) {
        maps.chapters.set(chapter.id, chapter);
        return success(chapter);
      },
      async update(chapterId, patch) {
        const existing = maps.chapters.get(chapterId);
        if (!existing) return failure(createServiceError(CertificationErrorCode.NOT_FOUND, `Chapter not found: ${chapterId}`));
        const updated = { ...existing, ...patch, updatedAt: nowIso() };
        maps.chapters.set(chapterId, updated);
        return success(updated);
      },
      async findById(chapterId) {
        return success(maps.chapters.get(chapterId) ?? null);
      },
      async findByCertification(certificationId) {
        const items = [...maps.chapters.values()]
          .filter((c) => c.certificationId === certificationId && !c.deletedAt)
          .sort((a, b) => a.sortOrder - b.sortOrder);
        return success(items);
      },
      async search(query: ChapterQuery) {
        let items = [...maps.chapters.values()].filter(
          (c) => c.certificationId === query.certificationId && !c.deletedAt
        );
        if (query.programId) items = items.filter((c) => c.programId === query.programId);
        items = filterByStatus(items, query.status);
        items = applySort(items, query.sortBy ?? "sortOrder", query.sortDirection);
        return success(paginate(items, query));
      },
      async delete(chapterId) {
        return softDelete(maps.chapters, chapterId, "Chapter");
      },
    },

    lessons: {
      async save(lesson) {
        maps.lessons.set(lesson.id, lesson);
        return success(lesson);
      },
      async update(lessonId, patch) {
        const existing = maps.lessons.get(lessonId);
        if (!existing) return failure(createServiceError(CertificationErrorCode.NOT_FOUND, `Lesson not found: ${lessonId}`));
        const updated = { ...existing, ...patch, updatedAt: nowIso() };
        maps.lessons.set(lessonId, updated);
        return success(updated);
      },
      async findById(lessonId) {
        return success(maps.lessons.get(lessonId) ?? null);
      },
      async findByChapter(chapterId) {
        const items = [...maps.lessons.values()]
          .filter((l) => l.chapterId === chapterId && !l.deletedAt)
          .sort((a, b) => a.sortOrder - b.sortOrder);
        return success(items);
      },
      async findByTopic(topicId) {
        const items = [...maps.lessons.values()]
          .filter((l) => l.topicId === topicId && !l.deletedAt)
          .sort((a, b) => a.sortOrder - b.sortOrder);
        return success(items);
      },
      async search(query: LessonQuery) {
        let items = [...maps.lessons.values()].filter((l) => !l.deletedAt);
        if (query.certificationId) items = items.filter((l) => l.certificationId === query.certificationId);
        if (query.chapterId) items = items.filter((l) => l.chapterId === query.chapterId);
        if (query.topicId) items = items.filter((l) => l.topicId === query.topicId);
        items = filterByStatus(items, query.status);
        items = applySort(items, query.sortBy ?? "sortOrder", query.sortDirection);
        return success(paginate(items, query));
      },
      async delete(lessonId) {
        return softDelete(maps.lessons, lessonId, "Lesson");
      },
    },

    learningPaths: {
      async save(path) {
        maps.learningPaths.set(path.id, path);
        return success(path);
      },
      async update(pathId, patch) {
        const existing = maps.learningPaths.get(pathId);
        if (!existing) return failure(createServiceError(CertificationErrorCode.NOT_FOUND, `Learning path not found: ${pathId}`));
        const updated = { ...existing, ...patch, updatedAt: nowIso() };
        maps.learningPaths.set(pathId, updated);
        return success(updated);
      },
      async findById(pathId) {
        return success(maps.learningPaths.get(pathId) ?? null);
      },
      async findByCertification(certificationId) {
        const items = [...maps.learningPaths.values()].filter(
          (p) => p.certificationId === certificationId && !p.deletedAt
        );
        return success(items);
      },
      async findDefault(certificationId) {
        const match = [...maps.learningPaths.values()].find(
          (p) => p.certificationId === certificationId && p.isDefault && !p.deletedAt
        );
        return success(match ?? null);
      },
      async search(query: LearningPathQuery) {
        let items = [...maps.learningPaths.values()].filter(
          (p) => p.certificationId === query.certificationId && !p.deletedAt
        );
        if (query.isDefault !== undefined) items = items.filter((p) => p.isDefault === query.isDefault);
        items = filterByStatus(items, query.status);
        return success(paginate(items, query));
      },
      async delete(pathId) {
        return softDelete(maps.learningPaths, pathId, "Learning path");
      },
    },

    examBlueprints: {
      async save(blueprint) {
        maps.examBlueprints.set(blueprint.id, blueprint);
        return success(blueprint);
      },
      async update(blueprintId, patch) {
        const existing = maps.examBlueprints.get(blueprintId);
        if (!existing) return failure(createServiceError(CertificationErrorCode.NOT_FOUND, `Exam blueprint not found: ${blueprintId}`));
        const updated = { ...existing, ...patch, updatedAt: nowIso() };
        maps.examBlueprints.set(blueprintId, updated);
        return success(updated);
      },
      async findById(blueprintId) {
        return success(maps.examBlueprints.get(blueprintId) ?? null);
      },
      async findByCertification(certificationId) {
        const items = [...maps.examBlueprints.values()].filter(
          (b) => b.certificationId === certificationId && !b.deletedAt
        );
        return success(items);
      },
      async findOfficial(certificationId) {
        const match = [...maps.examBlueprints.values()].find(
          (b) => b.certificationId === certificationId && b.isOfficial && !b.deletedAt
        );
        return success(match ?? null);
      },
      async search(query: ExamBlueprintQuery) {
        let items = [...maps.examBlueprints.values()].filter(
          (b) => b.certificationId === query.certificationId && !b.deletedAt
        );
        if (query.isOfficial !== undefined) items = items.filter((b) => b.isOfficial === query.isOfficial);
        items = filterByStatus(items, query.status);
        return success(paginate(items, query));
      },
      async delete(blueprintId) {
        return softDelete(maps.examBlueprints, blueprintId, "Exam blueprint");
      },
    },

    examVersions: {
      async save(version) {
        maps.examVersions.set(version.id, version);
        return success(version);
      },
      async update(versionId, patch) {
        const existing = maps.examVersions.get(versionId);
        if (!existing) return failure(createServiceError(CertificationErrorCode.NOT_FOUND, `Exam version not found: ${versionId}`));
        const updated = { ...existing, ...patch, updatedAt: nowIso() };
        maps.examVersions.set(versionId, updated);
        return success(updated);
      },
      async findById(versionId) {
        return success(maps.examVersions.get(versionId) ?? null);
      },
      async findByCertification(certificationId) {
        const items = [...maps.examVersions.values()].filter(
          (v) => v.certificationId === certificationId && !v.deletedAt
        );
        return success(items);
      },
      async findCurrent(certificationId) {
        const match = [...maps.examVersions.values()].find(
          (v) => v.certificationId === certificationId && v.isCurrent && !v.deletedAt
        );
        return success(match ?? null);
      },
      async search(query: ExamVersionQuery) {
        let items = [...maps.examVersions.values()].filter(
          (v) => v.certificationId === query.certificationId && !v.deletedAt
        );
        if (query.blueprintId) items = items.filter((v) => v.blueprintId === query.blueprintId);
        if (query.isCurrent !== undefined) items = items.filter((v) => v.isCurrent === query.isCurrent);
        return success(paginate(items, query));
      },
      async delete(versionId) {
        return softDelete(maps.examVersions, versionId, "Exam version");
      },
    },

    languages: {
      async save(language) {
        maps.languages.set(language.id, language);
        return success(language);
      },
      async update(languageId, patch) {
        const existing = maps.languages.get(languageId);
        if (!existing) return failure(createServiceError(CertificationErrorCode.NOT_FOUND, `Language not found: ${languageId}`));
        const updated = { ...existing, ...patch, updatedAt: nowIso() };
        maps.languages.set(languageId, updated);
        return success(updated);
      },
      async findById(languageId) {
        return success(maps.languages.get(languageId) ?? null);
      },
      async findByCode(code) {
        const match = [...maps.languages.values()].find((l) => l.code === code && !l.deletedAt);
        return success(match ?? null);
      },
      async findAll() {
        return success([...maps.languages.values()].filter((l) => !l.deletedAt));
      },
      async delete(languageId) {
        return softDelete(maps.languages, languageId, "Language");
      },
    },

    prerequisites: {
      async save(prerequisite) {
        maps.prerequisites.set(prerequisite.id, prerequisite);
        return success(prerequisite);
      },
      async update(prerequisiteId, patch) {
        const existing = maps.prerequisites.get(prerequisiteId);
        if (!existing) return failure(createServiceError(CertificationErrorCode.NOT_FOUND, `Prerequisite not found: ${prerequisiteId}`));
        const updated = { ...existing, ...patch, updatedAt: nowIso() };
        maps.prerequisites.set(prerequisiteId, updated);
        return success(updated);
      },
      async findById(prerequisiteId) {
        return success(maps.prerequisites.get(prerequisiteId) ?? null);
      },
      async findByCertification(certificationId) {
        const items = [...maps.prerequisites.values()]
          .filter((p) => p.certificationId === certificationId && !p.deletedAt)
          .sort((a, b) => a.sortOrder - b.sortOrder);
        return success(items);
      },
      async search(query: PrerequisiteQuery) {
        let items = [...maps.prerequisites.values()].filter(
          (p) => p.certificationId === query.certificationId && !p.deletedAt
        );
        if (query.type) items = items.filter((p) => p.type === query.type);
        return success(paginate(items, query));
      },
      async delete(prerequisiteId) {
        return softDelete(maps.prerequisites, prerequisiteId, "Prerequisite");
      },
    },

    learningOutcomes: {
      async save(outcome) {
        maps.learningOutcomes.set(outcome.id, outcome);
        return success(outcome);
      },
      async update(outcomeId, patch) {
        const existing = maps.learningOutcomes.get(outcomeId);
        if (!existing) return failure(createServiceError(CertificationErrorCode.NOT_FOUND, `Learning outcome not found: ${outcomeId}`));
        const updated = { ...existing, ...patch, updatedAt: nowIso() };
        maps.learningOutcomes.set(outcomeId, updated);
        return success(updated);
      },
      async findById(outcomeId) {
        return success(maps.learningOutcomes.get(outcomeId) ?? null);
      },
      async findByCertification(certificationId) {
        const items = [...maps.learningOutcomes.values()]
          .filter((o) => o.certificationId === certificationId && !o.deletedAt)
          .sort((a, b) => a.sortOrder - b.sortOrder);
        return success(items);
      },
      async search(query: LearningOutcomeQuery) {
        let items = [...maps.learningOutcomes.values()].filter(
          (o) => o.certificationId === query.certificationId && !o.deletedAt
        );
        if (query.domainId) items = items.filter((o) => o.domainId === query.domainId);
        if (query.topicId) items = items.filter((o) => o.topicId === query.topicId);
        return success(paginate(items, query));
      },
      async delete(outcomeId) {
        return softDelete(maps.learningOutcomes, outcomeId, "Learning outcome");
      },
    },
  };
}

export const inMemoryCertificationManagementStore =
  createInMemoryCertificationManagementStore();
