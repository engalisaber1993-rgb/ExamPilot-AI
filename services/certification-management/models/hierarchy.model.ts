/**
 * Enterprise Certification Management — hierarchy model helpers.
 */

import type {
  Certification,
  CertificationContentStats,
  CertificationHierarchy,
  CertificationIntegrationRefs,
  ChapterHierarchyNode,
  DomainHierarchyNode,
  HierarchyNodeRef,
  HierarchyTree,
  ICertificationManagementStore,
  TopicHierarchyNode,
} from "@/types/certification-management";

export async function buildCertificationHierarchy(
  store: ICertificationManagementStore,
  certificationId: string
): Promise<CertificationHierarchy | null> {
  const certResult = await store.certifications.findById(certificationId);
  if (!certResult.success || !certResult.data) return null;

  const certification = certResult.data;

  const [
    providerResult,
    domainsResult,
    chaptersResult,
    prerequisitesResult,
    outcomesResult,
    pathsResult,
    blueprintsResult,
    versionsResult,
    languagesResult,
  ] = await Promise.all([
    store.providers.findById(certification.providerId),
    store.domains.findByCertification(certificationId),
    store.chapters.findByCertification(certificationId),
    store.prerequisites.findByCertification(certificationId),
    store.learningOutcomes.findByCertification(certificationId),
    store.learningPaths.findByCertification(certificationId),
    store.examBlueprints.findByCertification(certificationId),
    store.examVersions.findByCertification(certificationId),
    store.languages.findAll(),
  ]);

  const provider = providerResult.success ? providerResult.data : null;
  if (!provider) return null;

  const domains = domainsResult.success ? domainsResult.data : [];
  const domainNodes: DomainHierarchyNode[] = [];

  for (const domain of domains) {
    const topicsResult = await store.topics.findByDomain(domain.id);
    const topics = topicsResult.success ? topicsResult.data : [];
    const topicNodes: TopicHierarchyNode[] = [];

    for (const topic of topics) {
      const lessonsResult = await store.lessons.findByTopic(topic.id);
      const lessons = lessonsResult.success ? lessonsResult.data : [];
      topicNodes.push({ topic, lessons });
    }

    domainNodes.push({ domain, topics: topicNodes });
  }

  const chapters = chaptersResult.success ? chaptersResult.data : [];
  const chapterNodes: ChapterHierarchyNode[] = [];

  for (const chapter of chapters) {
    const lessonsResult = await store.lessons.findByChapter(chapter.id);
    const lessons = lessonsResult.success ? lessonsResult.data : [];
    chapterNodes.push({ chapter, lessons });
  }

  let program;
  if (certification.programId) {
    const programResult = await store.programs.findById(certification.programId);
    if (programResult.success && programResult.data) {
      program = programResult.data;
    }
  }

  return {
    certification,
    provider,
    program,
    domains: domainNodes,
    chapters: chapterNodes,
    prerequisites: prerequisitesResult.success ? prerequisitesResult.data : [],
    learningOutcomes: outcomesResult.success ? outcomesResult.data : [],
    learningPaths: pathsResult.success ? pathsResult.data : [],
    examBlueprints: blueprintsResult.success ? blueprintsResult.data : [],
    examVersions: versionsResult.success ? versionsResult.data : [],
    languages: languagesResult.success ? languagesResult.data : [],
  };
}

export function buildHierarchyTree(
  certification: Certification,
  domainNodes: DomainHierarchyNode[],
  chapterNodes: ChapterHierarchyNode[]
): HierarchyTree {
  const nodes: HierarchyNodeRef[] = [
    {
      id: certification.id,
      type: "certification",
      code: certification.code,
      sortOrder: 0,
    },
  ];

  for (const { domain, topics } of domainNodes) {
    nodes.push({
      id: domain.id,
      type: "domain",
      code: domain.code,
      parentId: certification.id,
      sortOrder: domain.sortOrder,
    });

    for (const { topic } of topics) {
      nodes.push({
        id: topic.id,
        type: "topic",
        code: topic.code,
        parentId: domain.id,
        sortOrder: topic.sortOrder,
      });
    }
  }

  for (const { chapter, lessons } of chapterNodes) {
    nodes.push({
      id: chapter.id,
      type: "chapter",
      code: chapter.code,
      parentId: certification.id,
      sortOrder: chapter.sortOrder,
    });

    for (const lesson of lessons) {
      nodes.push({
        id: lesson.id,
        type: "lesson",
        code: lesson.code,
        parentId: chapter.id,
        sortOrder: lesson.sortOrder,
      });
    }
  }

  for (const { topics } of domainNodes) {
    for (const { topic, lessons } of topics) {
      for (const lesson of lessons) {
        nodes.push({
          id: lesson.id,
          type: "lesson",
          code: lesson.code,
          parentId: topic.id,
          sortOrder: lesson.sortOrder,
        });
      }
    }
  }

  return { certificationId: certification.id, nodes };
}

export function computeContentStats(
  certificationId: string,
  hierarchy: CertificationHierarchy
): CertificationContentStats {
  let topicCount = 0;
  let lessonCount = 0;
  let questionCount = 0;
  let flashcardCount = 0;
  let resourceCount = 0;
  let mockExamCount = 0;

  for (const { domain, topics } of hierarchy.domains) {
    if (domain.refs) {
      questionCount += domain.refs.questionIds.length;
      flashcardCount += domain.refs.flashcardIds.length;
      resourceCount += domain.refs.resourceIds.length;
      mockExamCount += domain.refs.mockExamIds.length;
    }
    topicCount += topics.length;
    for (const { topic, lessons } of topics) {
      if (topic.refs) {
        questionCount += topic.refs.questionIds.length;
        flashcardCount += topic.refs.flashcardIds.length;
        resourceCount += topic.refs.resourceIds.length;
        mockExamCount += topic.refs.mockExamIds.length;
      }
      lessonCount += lessons.length;
      for (const lesson of lessons) {
        if (lesson.refs) {
          questionCount += lesson.refs.questionIds.length;
          flashcardCount += lesson.refs.flashcardIds.length;
          resourceCount += lesson.refs.resourceIds.length;
          mockExamCount += lesson.refs.mockExamIds.length;
        }
      }
    }
  }

  for (const { chapter, lessons } of hierarchy.chapters) {
    if (chapter.refs) {
      questionCount += chapter.refs.questionIds.length;
      flashcardCount += chapter.refs.flashcardIds.length;
      resourceCount += chapter.refs.resourceIds.length;
      mockExamCount += chapter.refs.mockExamIds.length;
    }
    lessonCount += lessons.length;
  }

  return {
    certificationId,
    domainCount: hierarchy.domains.length,
    topicCount,
    chapterCount: hierarchy.chapters.length,
    lessonCount,
    prerequisiteCount: hierarchy.prerequisites.length,
    learningOutcomeCount: hierarchy.learningOutcomes.length,
    learningPathCount: hierarchy.learningPaths.length,
    examBlueprintCount: hierarchy.examBlueprints.length,
    questionCount,
    flashcardCount,
    resourceCount,
    mockExamCount,
  };
}

export function collectIntegrationRefs(
  certificationId: string,
  hierarchy: CertificationHierarchy
): CertificationIntegrationRefs {
  const questionIds = new Set<string>();
  const flashcardIds = new Set<string>();
  const resourceIds = new Set<string>();
  const mockExamIds = new Set<string>();

  const collect = (refs?: {
    questionIds: string[];
    flashcardIds: string[];
    resourceIds: string[];
    mockExamIds: string[];
  }) => {
    if (!refs) return;
    refs.questionIds.forEach((id) => questionIds.add(id));
    refs.flashcardIds.forEach((id) => flashcardIds.add(id));
    refs.resourceIds.forEach((id) => resourceIds.add(id));
    refs.mockExamIds.forEach((id) => mockExamIds.add(id));
  };

  for (const { domain, topics } of hierarchy.domains) {
    collect(domain.refs);
    for (const { topic, lessons } of topics) {
      collect(topic.refs);
      for (const lesson of lessons) collect(lesson.refs);
    }
  }

  for (const { chapter, lessons } of hierarchy.chapters) {
    collect(chapter.refs);
    for (const lesson of lessons) collect(lesson.refs);
  }

  const defaultPath = hierarchy.learningPaths.find((p) => p.isDefault);

  return {
    certificationId,
    questionIds: [...questionIds],
    flashcardIds: [...flashcardIds],
    resourceIds: [...resourceIds],
    mockExamIds: [...mockExamIds],
    workflowTemplateId: defaultPath?.metadata?.workflowTemplateId as string | undefined,
    aiTutorConfigId: hierarchy.certification.metadata?.aiTutorConfigId as string | undefined,
  };
}
