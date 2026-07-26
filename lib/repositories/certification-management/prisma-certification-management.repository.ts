/**
 * Enterprise Certification Management — Prisma-backed composite store.
 */

import { PlatformModule } from "@/lib/generated/prisma";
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
  Prerequisite,
  PrerequisiteQuery,
  Program,
  ProgramQuery,
  Provider,
  ProviderQuery,
  Topic,
  TopicQuery,
} from "@/types/certification-management";
import {
  CertificationErrorCode,
  type CertificationServiceResult,
} from "@/types/certification-management";
import {
  applySort,
  createServiceError,
  failure,
  matchesSearch,
  nowIso,
  paginate,
  success,
} from "@/services/certification-management/utils/certification.utils";

import {
  createPrismaEntityCollection,
  findEntityByLookupKey,
  findEntityBySlug,
  type PrismaEntityCollection,
} from "../base/entity-collection";

const providers = createPrismaEntityCollection<Provider>(
  PlatformModule.CERTIFICATION_MGMT,
  "provider",
  (provider) => ({
    slug: provider.code.toLowerCase(),
    lookupKey: provider.code.toLowerCase(),
    status: provider.status,
  })
);

const programs = createPrismaEntityCollection<Program>(
  PlatformModule.CERTIFICATION_MGMT,
  "program",
  (program) => ({
    parentId: program.providerId,
    lookupKey: `${program.providerId}:${program.code.toLowerCase()}`,
    status: program.status,
  })
);

const certifications = createPrismaEntityCollection<Certification>(
  PlatformModule.CERTIFICATION_MGMT,
  "certification",
  (certification) => ({
    parentId: certification.providerId,
    slug: certification.slug,
    lookupKey: certification.code.toLowerCase(),
    status: certification.status,
  })
);

const domains = createPrismaEntityCollection<Domain>(
  PlatformModule.CERTIFICATION_MGMT,
  "domain",
  (domain) => ({
    parentId: domain.certificationId,
    status: domain.status,
  })
);

const topics = createPrismaEntityCollection<Topic>(
  PlatformModule.CERTIFICATION_MGMT,
  "topic",
  (topic) => ({
    parentId: topic.domainId,
    status: topic.status,
  })
);

const chapters = createPrismaEntityCollection<Chapter>(
  PlatformModule.CERTIFICATION_MGMT,
  "chapter",
  (chapter) => ({
    parentId: chapter.certificationId,
    status: chapter.status,
  })
);

const lessons = createPrismaEntityCollection<Lesson>(
  PlatformModule.CERTIFICATION_MGMT,
  "lesson",
  (lesson) => ({
    parentId: lesson.chapterId ?? lesson.topicId,
    status: lesson.status,
  })
);

const learningPaths = createPrismaEntityCollection<LearningPath>(
  PlatformModule.CERTIFICATION_MGMT,
  "learning_path",
  (path) => ({
    parentId: path.certificationId,
    status: path.status,
  })
);

const examBlueprints = createPrismaEntityCollection<ExamBlueprint>(
  PlatformModule.CERTIFICATION_MGMT,
  "exam_blueprint",
  (blueprint) => ({
    parentId: blueprint.certificationId,
    status: blueprint.status,
  })
);

const examVersions = createPrismaEntityCollection<ExamVersion>(
  PlatformModule.CERTIFICATION_MGMT,
  "exam_version",
  (version) => ({
    parentId: version.certificationId,
    status: version.isCurrent ? "current" : "inactive",
  })
);

const languages = createPrismaEntityCollection<Language>(
  PlatformModule.CERTIFICATION_MGMT,
  "language",
  (language) => ({
    lookupKey: language.code,
    status: language.isActive ? "active" : "inactive",
  })
);

const prerequisites = createPrismaEntityCollection<Prerequisite>(
  PlatformModule.CERTIFICATION_MGMT,
  "prerequisite",
  (prerequisite) => ({
    parentId: prerequisite.certificationId,
  })
);

const learningOutcomes = createPrismaEntityCollection<LearningOutcome>(
  PlatformModule.CERTIFICATION_MGMT,
  "learning_outcome",
  (outcome) => ({
    parentId: outcome.certificationId,
  })
);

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

async function softDeleteEntity<T extends { id: string }>(
  collection: PrismaEntityCollection<T>,
  id: string,
  label: string
): Promise<CertificationServiceResult<void>> {
  const existing = await collection.findById(id);
  if (!existing) {
    return failure(
      createServiceError(CertificationErrorCode.NOT_FOUND, `${label} not found: ${id}`)
    );
  }
  await collection.softDelete(id);
  return success(undefined);
}

async function updateEntity<T extends { id: string; updatedAt: string }>(
  collection: PrismaEntityCollection<T>,
  entityId: string,
  patch: Partial<T>,
  label: string
): Promise<CertificationServiceResult<T>> {
  const existing = await collection.findById(entityId);
  if (!existing) {
    return failure(
      createServiceError(CertificationErrorCode.NOT_FOUND, `${label} not found: ${entityId}`)
    );
  }
  const updated = { ...existing, ...patch, updatedAt: nowIso() };
  await collection.save(updated);
  return success(updated);
}

export const prismaCertificationManagementStore: ICertificationManagementStore = {
  providers: {
    async save(provider) {
      await providers.save(provider);
      return success(provider);
    },
    async update(providerId, patch) {
      return updateEntity(providers, providerId, patch, "Provider");
    },
    async findById(providerId) {
      return success(await providers.findById(providerId));
    },
    async findByCode(code) {
      const match = await findEntityByLookupKey<Provider>(
        PlatformModule.CERTIFICATION_MGMT,
        "provider",
        code.toLowerCase()
      );
      return success(match && !match.deletedAt ? match : null);
    },
    async search(query: ProviderQuery) {
      let items = filterByStatus(await providers.listAll(), query.status);
      items = filterBySearch(items, query.search, [(p) => p.name, (p) => p.code]);
      if (query.type) {
        const types = Array.isArray(query.type) ? query.type : [query.type];
        items = items.filter((p) => types.includes(p.type));
      }
      items = applySort(items, query.sortBy, query.sortDirection);
      return success(paginate(items, query));
    },
    async delete(providerId) {
      return softDeleteEntity(providers, providerId, "Provider");
    },
  },

  programs: {
    async save(program) {
      await programs.save(program);
      return success(program);
    },
    async update(programId, patch) {
      return updateEntity(programs, programId, patch, "Program");
    },
    async findById(programId) {
      return success(await programs.findById(programId));
    },
    async findByCode(providerId, code) {
      const match = await findEntityByLookupKey<Program>(
        PlatformModule.CERTIFICATION_MGMT,
        "program",
        `${providerId}:${code.toLowerCase()}`
      );
      return success(match && !match.deletedAt ? match : null);
    },
    async search(query: ProgramQuery) {
      let items = filterByStatus(await programs.listAll(), query.status);
      if (query.providerId) items = items.filter((p) => p.providerId === query.providerId);
      if (query.certificationId) {
        items = items.filter((p) => p.certificationId === query.certificationId);
      }
      items = filterBySearch(items, query.search, [
        (p) => p.code,
        (p) => p.name.translations[p.name.defaultLocale],
      ]);
      items = applySort(items, query.sortBy, query.sortDirection);
      return success(paginate(items, query));
    },
    async delete(programId) {
      return softDeleteEntity(programs, programId, "Program");
    },
  },

  certifications: {
    async save(certification) {
      await certifications.save(certification);
      return success(certification);
    },
    async update(certificationId, patch) {
      return updateEntity(certifications, certificationId, patch, "Certification");
    },
    async findById(certificationId) {
      return success(await certifications.findById(certificationId));
    },
    async findByCode(code) {
      const match = await findEntityByLookupKey<Certification>(
        PlatformModule.CERTIFICATION_MGMT,
        "certification",
        code.toLowerCase()
      );
      return success(match && !match.deletedAt ? match : null);
    },
    async findBySlug(slug) {
      const match = await findEntityBySlug<Certification>(
        PlatformModule.CERTIFICATION_MGMT,
        "certification",
        slug
      );
      return success(match && !match.deletedAt ? match : null);
    },
    async search(query: CertificationQuery) {
      let items = filterByStatus(await certifications.listAll(), query.status);
      if (query.providerId) items = items.filter((c) => c.providerId === query.providerId);
      if (query.programId) items = items.filter((c) => c.programId === query.programId);
      if (query.difficulty) {
        const levels = Array.isArray(query.difficulty) ? query.difficulty : [query.difficulty];
        items = items.filter((c) => levels.includes(c.difficulty));
      }
      if (query.language) items = items.filter((c) => c.languages.includes(query.language!));
      if (query.tags?.length) {
        items = items.filter((c) => query.tags!.some((t) => c.tags.includes(t)));
      }
      items = filterBySearch(items, query.search, [
        (c) => c.code,
        (c) => c.slug,
        (c) => c.title.translations[c.title.defaultLocale],
      ]);
      items = applySort(items, query.sortBy, query.sortDirection);
      return success(paginate(items, query));
    },
    async delete(certificationId) {
      return softDeleteEntity(certifications, certificationId, "Certification");
    },
  },

  domains: {
    async save(domain) {
      await domains.save(domain);
      return success(domain);
    },
    async update(domainId, patch) {
      return updateEntity(domains, domainId, patch, "Domain");
    },
    async findById(domainId) {
      return success(await domains.findById(domainId));
    },
    async findByCertification(certificationId) {
      const items = (await domains.filter(
        (d) => d.certificationId === certificationId && !d.deletedAt
      )).sort((a, b) => a.sortOrder - b.sortOrder);
      return success(items);
    },
    async search(query: DomainQuery) {
      let items = (await domains.filter(
        (d) => d.certificationId === query.certificationId && !d.deletedAt
      ));
      items = filterByStatus(items, query.status);
      items = applySort(items, query.sortBy ?? "sortOrder", query.sortDirection);
      return success(paginate(items, query));
    },
    async delete(domainId) {
      return softDeleteEntity(domains, domainId, "Domain");
    },
  },

  topics: {
    async save(topic) {
      await topics.save(topic);
      return success(topic);
    },
    async update(topicId, patch) {
      return updateEntity(topics, topicId, patch, "Topic");
    },
    async findById(topicId) {
      return success(await topics.findById(topicId));
    },
    async findByDomain(domainId) {
      const items = (await topics.filter((t) => t.domainId === domainId && !t.deletedAt)).sort(
        (a, b) => a.sortOrder - b.sortOrder
      );
      return success(items);
    },
    async findByCertification(certificationId) {
      const items = (await topics.filter(
        (t) => t.certificationId === certificationId && !t.deletedAt
      )).sort((a, b) => a.sortOrder - b.sortOrder);
      return success(items);
    },
    async search(query: TopicQuery) {
      let items = (await topics.filter((t) => !t.deletedAt));
      if (query.certificationId) {
        items = items.filter((t) => t.certificationId === query.certificationId);
      }
      if (query.domainId) items = items.filter((t) => t.domainId === query.domainId);
      items = filterByStatus(items, query.status);
      items = applySort(items, query.sortBy ?? "sortOrder", query.sortDirection);
      return success(paginate(items, query));
    },
    async delete(topicId) {
      return softDeleteEntity(topics, topicId, "Topic");
    },
  },

  chapters: {
    async save(chapter) {
      await chapters.save(chapter);
      return success(chapter);
    },
    async update(chapterId, patch) {
      return updateEntity(chapters, chapterId, patch, "Chapter");
    },
    async findById(chapterId) {
      return success(await chapters.findById(chapterId));
    },
    async findByCertification(certificationId) {
      const items = (await chapters.filter(
        (c) => c.certificationId === certificationId && !c.deletedAt
      )).sort((a, b) => a.sortOrder - b.sortOrder);
      return success(items);
    },
    async search(query: ChapterQuery) {
      let items = await chapters.filter(
        (c) => c.certificationId === query.certificationId && !c.deletedAt
      );
      if (query.programId) items = items.filter((c) => c.programId === query.programId);
      items = filterByStatus(items, query.status);
      items = applySort(items, query.sortBy ?? "sortOrder", query.sortDirection);
      return success(paginate(items, query));
    },
    async delete(chapterId) {
      return softDeleteEntity(chapters, chapterId, "Chapter");
    },
  },

  lessons: {
    async save(lesson) {
      await lessons.save(lesson);
      return success(lesson);
    },
    async update(lessonId, patch) {
      return updateEntity(lessons, lessonId, patch, "Lesson");
    },
    async findById(lessonId) {
      return success(await lessons.findById(lessonId));
    },
    async findByChapter(chapterId) {
      const items = (await lessons.filter((l) => l.chapterId === chapterId && !l.deletedAt)).sort(
        (a, b) => a.sortOrder - b.sortOrder
      );
      return success(items);
    },
    async findByTopic(topicId) {
      const items = (await lessons.filter((l) => l.topicId === topicId && !l.deletedAt)).sort(
        (a, b) => a.sortOrder - b.sortOrder
      );
      return success(items);
    },
    async search(query: LessonQuery) {
      let items = await lessons.filter((l) => !l.deletedAt);
      if (query.certificationId) {
        items = items.filter((l) => l.certificationId === query.certificationId);
      }
      if (query.chapterId) items = items.filter((l) => l.chapterId === query.chapterId);
      if (query.topicId) items = items.filter((l) => l.topicId === query.topicId);
      items = filterByStatus(items, query.status);
      items = applySort(items, query.sortBy ?? "sortOrder", query.sortDirection);
      return success(paginate(items, query));
    },
    async delete(lessonId) {
      return softDeleteEntity(lessons, lessonId, "Lesson");
    },
  },

  learningPaths: {
    async save(path) {
      await learningPaths.save(path);
      return success(path);
    },
    async update(pathId, patch) {
      return updateEntity(learningPaths, pathId, patch, "Learning path");
    },
    async findById(pathId) {
      return success(await learningPaths.findById(pathId));
    },
    async findByCertification(certificationId) {
      const items = await learningPaths.filter(
        (p) => p.certificationId === certificationId && !p.deletedAt
      );
      return success(items);
    },
    async findDefault(certificationId) {
      const match = await learningPaths.findOne(
        (p) => p.certificationId === certificationId && p.isDefault && !p.deletedAt
      );
      return success(match ?? null);
    },
    async search(query: LearningPathQuery) {
      let items = await learningPaths.filter(
        (p) => p.certificationId === query.certificationId && !p.deletedAt
      );
      if (query.isDefault !== undefined) {
        items = items.filter((p) => p.isDefault === query.isDefault);
      }
      items = filterByStatus(items, query.status);
      return success(paginate(items, query));
    },
    async delete(pathId) {
      return softDeleteEntity(learningPaths, pathId, "Learning path");
    },
  },

  examBlueprints: {
    async save(blueprint) {
      await examBlueprints.save(blueprint);
      return success(blueprint);
    },
    async update(blueprintId, patch) {
      return updateEntity(examBlueprints, blueprintId, patch, "Exam blueprint");
    },
    async findById(blueprintId) {
      return success(await examBlueprints.findById(blueprintId));
    },
    async findByCertification(certificationId) {
      const items = await examBlueprints.filter(
        (b) => b.certificationId === certificationId && !b.deletedAt
      );
      return success(items);
    },
    async findOfficial(certificationId) {
      const match = await examBlueprints.findOne(
        (b) => b.certificationId === certificationId && b.isOfficial && !b.deletedAt
      );
      return success(match ?? null);
    },
    async search(query: ExamBlueprintQuery) {
      let items = await examBlueprints.filter(
        (b) => b.certificationId === query.certificationId && !b.deletedAt
      );
      if (query.isOfficial !== undefined) {
        items = items.filter((b) => b.isOfficial === query.isOfficial);
      }
      items = filterByStatus(items, query.status);
      return success(paginate(items, query));
    },
    async delete(blueprintId) {
      return softDeleteEntity(examBlueprints, blueprintId, "Exam blueprint");
    },
  },

  examVersions: {
    async save(version) {
      await examVersions.save(version);
      return success(version);
    },
    async update(versionId, patch) {
      return updateEntity(examVersions, versionId, patch, "Exam version");
    },
    async findById(versionId) {
      return success(await examVersions.findById(versionId));
    },
    async findByCertification(certificationId) {
      const items = await examVersions.filter(
        (v) => v.certificationId === certificationId && !v.deletedAt
      );
      return success(items);
    },
    async findCurrent(certificationId) {
      const match = await examVersions.findOne(
        (v) => v.certificationId === certificationId && v.isCurrent && !v.deletedAt
      );
      return success(match ?? null);
    },
    async search(query: ExamVersionQuery) {
      let items = await examVersions.filter(
        (v) => v.certificationId === query.certificationId && !v.deletedAt
      );
      if (query.blueprintId) items = items.filter((v) => v.blueprintId === query.blueprintId);
      if (query.isCurrent !== undefined) {
        items = items.filter((v) => v.isCurrent === query.isCurrent);
      }
      return success(paginate(items, query));
    },
    async delete(versionId) {
      return softDeleteEntity(examVersions, versionId, "Exam version");
    },
  },

  languages: {
    async save(language) {
      await languages.save(language);
      return success(language);
    },
    async update(languageId, patch) {
      return updateEntity(languages, languageId, patch, "Language");
    },
    async findById(languageId) {
      return success(await languages.findById(languageId));
    },
    async findByCode(code) {
      const match = await findEntityByLookupKey<Language>(
        PlatformModule.CERTIFICATION_MGMT,
        "language",
        code
      );
      return success(match && !match.deletedAt ? match : null);
    },
    async findAll() {
      const items = (await languages.listAll()).filter((l) => !l.deletedAt);
      return success(items);
    },
    async delete(languageId) {
      return softDeleteEntity(languages, languageId, "Language");
    },
  },

  prerequisites: {
    async save(prerequisite) {
      await prerequisites.save(prerequisite);
      return success(prerequisite);
    },
    async update(prerequisiteId, patch) {
      return updateEntity(prerequisites, prerequisiteId, patch, "Prerequisite");
    },
    async findById(prerequisiteId) {
      return success(await prerequisites.findById(prerequisiteId));
    },
    async findByCertification(certificationId) {
      const items = (await prerequisites.filter(
        (p) => p.certificationId === certificationId && !p.deletedAt
      )).sort((a, b) => a.sortOrder - b.sortOrder);
      return success(items);
    },
    async search(query: PrerequisiteQuery) {
      let items = await prerequisites.filter(
        (p) => p.certificationId === query.certificationId && !p.deletedAt
      );
      if (query.type) items = items.filter((p) => p.type === query.type);
      return success(paginate(items, query));
    },
    async delete(prerequisiteId) {
      return softDeleteEntity(prerequisites, prerequisiteId, "Prerequisite");
    },
  },

  learningOutcomes: {
    async save(outcome) {
      await learningOutcomes.save(outcome);
      return success(outcome);
    },
    async update(outcomeId, patch) {
      return updateEntity(learningOutcomes, outcomeId, patch, "Learning outcome");
    },
    async findById(outcomeId) {
      return success(await learningOutcomes.findById(outcomeId));
    },
    async findByCertification(certificationId) {
      const items = (await learningOutcomes.filter(
        (o) => o.certificationId === certificationId && !o.deletedAt
      )).sort((a, b) => a.sortOrder - b.sortOrder);
      return success(items);
    },
    async search(query: LearningOutcomeQuery) {
      let items = await learningOutcomes.filter(
        (o) => o.certificationId === query.certificationId && !o.deletedAt
      );
      if (query.domainId) items = items.filter((o) => o.domainId === query.domainId);
      if (query.topicId) items = items.filter((o) => o.topicId === query.topicId);
      return success(paginate(items, query));
    },
    async delete(outcomeId) {
      return softDeleteEntity(learningOutcomes, outcomeId, "Learning outcome");
    },
  },
};
