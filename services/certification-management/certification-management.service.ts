/**
 * Enterprise Certification Management — top-level orchestrator service.
 */

import type {
  CertificationManagementDependencies,
  ICertificationManagementService,
} from "@/types/certification-management";

import { createChapterService } from "./chapter.service";
import { createCertificationService } from "./certification.service";
import { createDomainService } from "./domain.service";
import { createExamBlueprintService } from "./exam-blueprint.service";
import { createExamVersionService } from "./exam-version.service";
import { createLanguageService } from "./language.service";
import { createLearningOutcomeService } from "./learning-outcome.service";
import { createLearningPathService } from "./learning-path.service";
import { createLessonService } from "./lesson.service";
import {
  buildCertificationHierarchy,
  buildHierarchyTree,
} from "./models/hierarchy.model";
import { createPrerequisiteService } from "./prerequisite.service";
import { createProgramService } from "./program.service";
import { createProviderService } from "./provider.service";
import { prismaCertificationManagementStore } from "@/lib/repositories/default-stores";
import { createTopicService } from "./topic.service";
import { notFound, success } from "./utils/certification.utils";

export type { CertificationManagementDependencies };

export function createCertificationManagementService(
  deps: CertificationManagementDependencies = {}
): ICertificationManagementService {
  const store = deps.store ?? prismaCertificationManagementStore;

  const provider = createProviderService(store);
  const program = createProgramService(store);
  const certification = createCertificationService(store);
  const domain = createDomainService(store);
  const topic = createTopicService(store);
  const chapter = createChapterService(store);
  const lesson = createLessonService(store);
  const learningPath = createLearningPathService(store);
  const examBlueprint = createExamBlueprintService(store);
  const examVersion = createExamVersionService(store);
  const language = createLanguageService(store);
  const prerequisite = createPrerequisiteService(store);
  const learningOutcome = createLearningOutcomeService(store);

  return {
    provider,
    program,
    certification,
    domain,
    topic,
    chapter,
    lesson,
    learningPath,
    examBlueprint,
    examVersion,
    language,
    prerequisite,
    learningOutcome,

    async buildHierarchyTree(certificationId) {
      const hierarchy = await buildCertificationHierarchy(store, certificationId);
      if (!hierarchy) return notFound("Certification", certificationId);

      return success(
        buildHierarchyTree(
          hierarchy.certification,
          hierarchy.domains,
          hierarchy.chapters
        )
      );
    },
  };
}

export const certificationManagementService = createCertificationManagementService();
