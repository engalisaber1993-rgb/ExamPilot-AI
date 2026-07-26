/**
 * Enterprise Certification Management — service interface contracts.
 * Implementations are injectable; no AI, UI, or API logic in interfaces.
 */

import type { Language } from "./common";
import type {
  Certification,
  Chapter,
  Domain,
  ExamBlueprint,
  ExamVersion,
  LearningOutcome,
  LearningPath,
  Lesson,
  Prerequisite,
  Program,
  Provider,
  Topic,
} from "./entities";
import type {
  CertificationContentStats,
  CertificationHierarchy,
  CertificationIntegrationRefs,
  HierarchyTree,
} from "./hierarchy";
import type {
  CertificationQuery,
  CertificationSearchResult,
  ChapterQuery,
  DomainQuery,
  ExamBlueprintQuery,
  ExamVersionQuery,
  LearningOutcomeQuery,
  LearningPathQuery,
  LessonQuery,
  PaginatedResult,
  PrerequisiteQuery,
  ProgramQuery,
  ProviderQuery,
  TopicQuery,
} from "./queries";
import type { CertificationServiceResult } from "./result";

/** Provider management service contract. */
export interface IProviderService {
  create(input: Omit<Provider, "id" | "createdAt" | "updatedAt">): Promise<CertificationServiceResult<Provider>>;
  update(providerId: string, patch: Partial<Provider>): Promise<CertificationServiceResult<Provider>>;
  getById(providerId: string): Promise<CertificationServiceResult<Provider>>;
  getByCode(code: string): Promise<CertificationServiceResult<Provider>>;
  list(query?: ProviderQuery): Promise<CertificationServiceResult<PaginatedResult<Provider>>>;
  archive(providerId: string): Promise<CertificationServiceResult<Provider>>;
}

/** Program management service contract. */
export interface IProgramService {
  create(input: Omit<Program, "id" | "createdAt" | "updatedAt">): Promise<CertificationServiceResult<Program>>;
  update(programId: string, patch: Partial<Program>): Promise<CertificationServiceResult<Program>>;
  getById(programId: string): Promise<CertificationServiceResult<Program>>;
  list(query: ProgramQuery): Promise<CertificationServiceResult<PaginatedResult<Program>>>;
  archive(programId: string): Promise<CertificationServiceResult<Program>>;
}

/** Certification management service contract. */
export interface ICertificationService {
  create(input: Omit<Certification, "id" | "createdAt" | "updatedAt">): Promise<CertificationServiceResult<Certification>>;
  update(certificationId: string, patch: Partial<Certification>): Promise<CertificationServiceResult<Certification>>;
  getById(certificationId: string): Promise<CertificationServiceResult<Certification>>;
  getByCode(code: string): Promise<CertificationServiceResult<Certification>>;
  getBySlug(slug: string): Promise<CertificationServiceResult<Certification>>;
  list(query?: CertificationQuery): Promise<CertificationServiceResult<PaginatedResult<Certification>>>;
  search(term: string): Promise<CertificationServiceResult<CertificationSearchResult[]>>;
  publish(certificationId: string): Promise<CertificationServiceResult<Certification>>;
  deprecate(certificationId: string): Promise<CertificationServiceResult<Certification>>;
  getHierarchy(certificationId: string): Promise<CertificationServiceResult<CertificationHierarchy>>;
  getContentStats(certificationId: string): Promise<CertificationServiceResult<CertificationContentStats>>;
  getIntegrationRefs(certificationId: string): Promise<CertificationServiceResult<CertificationIntegrationRefs>>;
}

/** Domain management service contract. */
export interface IDomainService {
  create(input: Omit<Domain, "id" | "createdAt" | "updatedAt">): Promise<CertificationServiceResult<Domain>>;
  update(domainId: string, patch: Partial<Domain>): Promise<CertificationServiceResult<Domain>>;
  getById(domainId: string): Promise<CertificationServiceResult<Domain>>;
  listByCertification(certificationId: string): Promise<CertificationServiceResult<Domain[]>>;
  list(query: DomainQuery): Promise<CertificationServiceResult<PaginatedResult<Domain>>>;
  reorder(certificationId: string, domainIds: string[]): Promise<CertificationServiceResult<Domain[]>>;
}

/** Topic management service contract. */
export interface ITopicService {
  create(input: Omit<Topic, "id" | "createdAt" | "updatedAt">): Promise<CertificationServiceResult<Topic>>;
  update(topicId: string, patch: Partial<Topic>): Promise<CertificationServiceResult<Topic>>;
  getById(topicId: string): Promise<CertificationServiceResult<Topic>>;
  listByDomain(domainId: string): Promise<CertificationServiceResult<Topic[]>>;
  list(query: TopicQuery): Promise<CertificationServiceResult<PaginatedResult<Topic>>>;
  reorder(domainId: string, topicIds: string[]): Promise<CertificationServiceResult<Topic[]>>;
}

/** Chapter management service contract. */
export interface IChapterService {
  create(input: Omit<Chapter, "id" | "createdAt" | "updatedAt">): Promise<CertificationServiceResult<Chapter>>;
  update(chapterId: string, patch: Partial<Chapter>): Promise<CertificationServiceResult<Chapter>>;
  getById(chapterId: string): Promise<CertificationServiceResult<Chapter>>;
  listByCertification(certificationId: string): Promise<CertificationServiceResult<Chapter[]>>;
  list(query: ChapterQuery): Promise<CertificationServiceResult<PaginatedResult<Chapter>>>;
  reorder(certificationId: string, chapterIds: string[]): Promise<CertificationServiceResult<Chapter[]>>;
}

/** Lesson management service contract. */
export interface ILessonService {
  create(input: Omit<Lesson, "id" | "createdAt" | "updatedAt">): Promise<CertificationServiceResult<Lesson>>;
  update(lessonId: string, patch: Partial<Lesson>): Promise<CertificationServiceResult<Lesson>>;
  getById(lessonId: string): Promise<CertificationServiceResult<Lesson>>;
  listByChapter(chapterId: string): Promise<CertificationServiceResult<Lesson[]>>;
  listByTopic(topicId: string): Promise<CertificationServiceResult<Lesson[]>>;
  list(query: LessonQuery): Promise<CertificationServiceResult<PaginatedResult<Lesson>>>;
}

/** Learning path management service contract. */
export interface ILearningPathService {
  create(input: Omit<LearningPath, "id" | "createdAt" | "updatedAt">): Promise<CertificationServiceResult<LearningPath>>;
  update(pathId: string, patch: Partial<LearningPath>): Promise<CertificationServiceResult<LearningPath>>;
  getById(pathId: string): Promise<CertificationServiceResult<LearningPath>>;
  getDefault(certificationId: string): Promise<CertificationServiceResult<LearningPath | null>>;
  list(query: LearningPathQuery): Promise<CertificationServiceResult<PaginatedResult<LearningPath>>>;
  setDefault(pathId: string): Promise<CertificationServiceResult<LearningPath>>;
}

/** Exam blueprint management service contract. */
export interface IExamBlueprintService {
  create(input: Omit<ExamBlueprint, "id" | "createdAt" | "updatedAt">): Promise<CertificationServiceResult<ExamBlueprint>>;
  update(blueprintId: string, patch: Partial<ExamBlueprint>): Promise<CertificationServiceResult<ExamBlueprint>>;
  getById(blueprintId: string): Promise<CertificationServiceResult<ExamBlueprint>>;
  getOfficial(certificationId: string): Promise<CertificationServiceResult<ExamBlueprint | null>>;
  list(query: ExamBlueprintQuery): Promise<CertificationServiceResult<PaginatedResult<ExamBlueprint>>>;
}

/** Exam version management service contract. */
export interface IExamVersionService {
  create(input: Omit<ExamVersion, "id" | "createdAt" | "updatedAt">): Promise<CertificationServiceResult<ExamVersion>>;
  update(versionId: string, patch: Partial<ExamVersion>): Promise<CertificationServiceResult<ExamVersion>>;
  getById(versionId: string): Promise<CertificationServiceResult<ExamVersion>>;
  getCurrent(certificationId: string): Promise<CertificationServiceResult<ExamVersion | null>>;
  list(query: ExamVersionQuery): Promise<CertificationServiceResult<PaginatedResult<ExamVersion>>>;
  setCurrent(versionId: string): Promise<CertificationServiceResult<ExamVersion>>;
}

/** Language management service contract. */
export interface ILanguageService {
  register(input: Omit<Language, "id" | "createdAt" | "updatedAt">): Promise<CertificationServiceResult<Language>>;
  update(languageId: string, patch: Partial<Language>): Promise<CertificationServiceResult<Language>>;
  getByCode(code: string): Promise<CertificationServiceResult<Language>>;
  listActive(): Promise<CertificationServiceResult<Language[]>>;
  listAll(): Promise<CertificationServiceResult<Language[]>>;
}

/** Prerequisite management service contract. */
export interface IPrerequisiteService {
  create(input: Omit<Prerequisite, "id" | "createdAt" | "updatedAt">): Promise<CertificationServiceResult<Prerequisite>>;
  update(prerequisiteId: string, patch: Partial<Prerequisite>): Promise<CertificationServiceResult<Prerequisite>>;
  getById(prerequisiteId: string): Promise<CertificationServiceResult<Prerequisite>>;
  listByCertification(certificationId: string): Promise<CertificationServiceResult<Prerequisite[]>>;
  validateChain(certificationId: string): Promise<CertificationServiceResult<boolean>>;
}

/** Learning outcome management service contract. */
export interface ILearningOutcomeService {
  create(input: Omit<LearningOutcome, "id" | "createdAt" | "updatedAt">): Promise<CertificationServiceResult<LearningOutcome>>;
  update(outcomeId: string, patch: Partial<LearningOutcome>): Promise<CertificationServiceResult<LearningOutcome>>;
  getById(outcomeId: string): Promise<CertificationServiceResult<LearningOutcome>>;
  listByCertification(certificationId: string): Promise<CertificationServiceResult<LearningOutcome[]>>;
  list(query: LearningOutcomeQuery): Promise<CertificationServiceResult<PaginatedResult<LearningOutcome>>>;
}

/** Top-level certification management facade orchestrating all sub-services. */
export interface ICertificationManagementService {
  provider: IProviderService;
  program: IProgramService;
  certification: ICertificationService;
  domain: IDomainService;
  topic: ITopicService;
  chapter: IChapterService;
  lesson: ILessonService;
  learningPath: ILearningPathService;
  examBlueprint: IExamBlueprintService;
  examVersion: IExamVersionService;
  language: ILanguageService;
  prerequisite: IPrerequisiteService;
  learningOutcome: ILearningOutcomeService;

  /** Build navigable hierarchy tree for a certification. */
  buildHierarchyTree(certificationId: string): Promise<CertificationServiceResult<HierarchyTree>>;
}

/** Factory input for creating certification entities with validation defaults. */
export type CertificationFactoryInput = {
  title: string;
  code: string;
  providerId: string;
  languages?: import("./enums").SupportedLanguageCode[];
  examDurationMinutes?: number;
  passingScore?: number;
  questionCount?: number;
  difficulty?: import("./enums").CertificationDifficulty;
};

/** Dependency injection contract for the certification management module. */
export type CertificationManagementDependencies = {
  store?: import("./store").ICertificationManagementStore;
};

/** Default module configuration. */
export const DEFAULT_CERTIFICATION_CONFIG = {
  defaultPassingScore: 70,
  defaultExamDurationMinutes: 180,
  defaultPageSize: 20,
  maxPrerequisiteDepth: 5,
} as const;

export type CertificationManagementConfig = typeof DEFAULT_CERTIFICATION_CONFIG;
