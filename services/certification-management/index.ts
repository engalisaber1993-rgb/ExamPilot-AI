/**
 * Enterprise Certification Management — module barrel export.
 */

export {
  certificationManagementService,
  createCertificationManagementService,
  type CertificationManagementDependencies,
} from "./certification-management.service";

export { createProviderService } from "./provider.service";
export { createProgramService } from "./program.service";
export { createCertificationService } from "./certification.service";
export { createDomainService } from "./domain.service";
export { createTopicService } from "./topic.service";
export { createChapterService } from "./chapter.service";
export { createLessonService } from "./lesson.service";
export { createLearningPathService } from "./learning-path.service";
export { createExamBlueprintService } from "./exam-blueprint.service";
export { createExamVersionService } from "./exam-version.service";
export { createLanguageService } from "./language.service";
export { createPrerequisiteService } from "./prerequisite.service";
export { createLearningOutcomeService } from "./learning-outcome.service";

export {
  createCertification,
  createCertificationFromInput,
  createProvider,
  createProgram,
  createDomain,
  createTopic,
  createChapter,
  createLesson,
  createLearningPath,
  createExamBlueprint,
  createExamVersion,
  createLanguage,
  createPrerequisite,
  createLearningOutcome,
  createDefaultLanguages,
} from "./factory/certification.factory";

export {
  inMemoryCertificationManagementStore,
  createInMemoryCertificationManagementStore,
} from "./store/in-memory-certification-management.store";

export {
  buildCertificationHierarchy,
  buildHierarchyTree,
  computeContentStats,
  collectIntegrationRefs,
} from "./models/hierarchy.model";

export {
  createServiceError,
  success,
  failure,
  generateEntityId,
  nowIso,
  slugify,
  paginate,
  notFound,
  validationFailed,
  CertificationErrorCode,
} from "./utils/certification.utils";

export { DEFAULT_CERTIFICATION_CONFIG } from "@/types/certification-management";
