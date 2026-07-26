/**
 * Enterprise Certification Management — repository (store) interfaces.
 * Implementations may use in-memory, Prisma, or external CMS backends.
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
  CertificationQuery,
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

/** Provider persistence contract. */
export interface IProviderRepository {
  save(provider: Provider): Promise<CertificationServiceResult<Provider>>;
  update(
    providerId: string,
    patch: Partial<Provider>
  ): Promise<CertificationServiceResult<Provider>>;
  findById(providerId: string): Promise<CertificationServiceResult<Provider | null>>;
  findByCode(code: string): Promise<CertificationServiceResult<Provider | null>>;
  search(query: ProviderQuery): Promise<CertificationServiceResult<PaginatedResult<Provider>>>;
  delete(providerId: string): Promise<CertificationServiceResult<void>>;
}

/** Program persistence contract. */
export interface IProgramRepository {
  save(program: Program): Promise<CertificationServiceResult<Program>>;
  update(
    programId: string,
    patch: Partial<Program>
  ): Promise<CertificationServiceResult<Program>>;
  findById(programId: string): Promise<CertificationServiceResult<Program | null>>;
  findByCode(
    providerId: string,
    code: string
  ): Promise<CertificationServiceResult<Program | null>>;
  search(query: ProgramQuery): Promise<CertificationServiceResult<PaginatedResult<Program>>>;
  delete(programId: string): Promise<CertificationServiceResult<void>>;
}

/** Certification persistence contract. */
export interface ICertificationRepository {
  save(certification: Certification): Promise<CertificationServiceResult<Certification>>;
  update(
    certificationId: string,
    patch: Partial<Certification>
  ): Promise<CertificationServiceResult<Certification>>;
  findById(
    certificationId: string
  ): Promise<CertificationServiceResult<Certification | null>>;
  findByCode(code: string): Promise<CertificationServiceResult<Certification | null>>;
  findBySlug(slug: string): Promise<CertificationServiceResult<Certification | null>>;
  search(
    query: CertificationQuery
  ): Promise<CertificationServiceResult<PaginatedResult<Certification>>>;
  delete(certificationId: string): Promise<CertificationServiceResult<void>>;
}

/** Domain persistence contract. */
export interface IDomainRepository {
  save(domain: Domain): Promise<CertificationServiceResult<Domain>>;
  update(
    domainId: string,
    patch: Partial<Domain>
  ): Promise<CertificationServiceResult<Domain>>;
  findById(domainId: string): Promise<CertificationServiceResult<Domain | null>>;
  findByCertification(
    certificationId: string
  ): Promise<CertificationServiceResult<Domain[]>>;
  search(query: DomainQuery): Promise<CertificationServiceResult<PaginatedResult<Domain>>>;
  delete(domainId: string): Promise<CertificationServiceResult<void>>;
}

/** Topic persistence contract. */
export interface ITopicRepository {
  save(topic: Topic): Promise<CertificationServiceResult<Topic>>;
  update(
    topicId: string,
    patch: Partial<Topic>
  ): Promise<CertificationServiceResult<Topic>>;
  findById(topicId: string): Promise<CertificationServiceResult<Topic | null>>;
  findByDomain(domainId: string): Promise<CertificationServiceResult<Topic[]>>;
  findByCertification(
    certificationId: string
  ): Promise<CertificationServiceResult<Topic[]>>;
  search(query: TopicQuery): Promise<CertificationServiceResult<PaginatedResult<Topic>>>;
  delete(topicId: string): Promise<CertificationServiceResult<void>>;
}

/** Chapter persistence contract. */
export interface IChapterRepository {
  save(chapter: Chapter): Promise<CertificationServiceResult<Chapter>>;
  update(
    chapterId: string,
    patch: Partial<Chapter>
  ): Promise<CertificationServiceResult<Chapter>>;
  findById(chapterId: string): Promise<CertificationServiceResult<Chapter | null>>;
  findByCertification(
    certificationId: string
  ): Promise<CertificationServiceResult<Chapter[]>>;
  search(query: ChapterQuery): Promise<CertificationServiceResult<PaginatedResult<Chapter>>>;
  delete(chapterId: string): Promise<CertificationServiceResult<void>>;
}

/** Lesson persistence contract. */
export interface ILessonRepository {
  save(lesson: Lesson): Promise<CertificationServiceResult<Lesson>>;
  update(
    lessonId: string,
    patch: Partial<Lesson>
  ): Promise<CertificationServiceResult<Lesson>>;
  findById(lessonId: string): Promise<CertificationServiceResult<Lesson | null>>;
  findByChapter(chapterId: string): Promise<CertificationServiceResult<Lesson[]>>;
  findByTopic(topicId: string): Promise<CertificationServiceResult<Lesson[]>>;
  search(query: LessonQuery): Promise<CertificationServiceResult<PaginatedResult<Lesson>>>;
  delete(lessonId: string): Promise<CertificationServiceResult<void>>;
}

/** Learning path persistence contract. */
export interface ILearningPathRepository {
  save(path: LearningPath): Promise<CertificationServiceResult<LearningPath>>;
  update(
    pathId: string,
    patch: Partial<LearningPath>
  ): Promise<CertificationServiceResult<LearningPath>>;
  findById(pathId: string): Promise<CertificationServiceResult<LearningPath | null>>;
  findByCertification(
    certificationId: string
  ): Promise<CertificationServiceResult<LearningPath[]>>;
  findDefault(
    certificationId: string
  ): Promise<CertificationServiceResult<LearningPath | null>>;
  search(
    query: LearningPathQuery
  ): Promise<CertificationServiceResult<PaginatedResult<LearningPath>>>;
  delete(pathId: string): Promise<CertificationServiceResult<void>>;
}

/** Exam blueprint persistence contract. */
export interface IExamBlueprintRepository {
  save(blueprint: ExamBlueprint): Promise<CertificationServiceResult<ExamBlueprint>>;
  update(
    blueprintId: string,
    patch: Partial<ExamBlueprint>
  ): Promise<CertificationServiceResult<ExamBlueprint>>;
  findById(
    blueprintId: string
  ): Promise<CertificationServiceResult<ExamBlueprint | null>>;
  findByCertification(
    certificationId: string
  ): Promise<CertificationServiceResult<ExamBlueprint[]>>;
  findOfficial(
    certificationId: string
  ): Promise<CertificationServiceResult<ExamBlueprint | null>>;
  search(
    query: ExamBlueprintQuery
  ): Promise<CertificationServiceResult<PaginatedResult<ExamBlueprint>>>;
  delete(blueprintId: string): Promise<CertificationServiceResult<void>>;
}

/** Exam version persistence contract. */
export interface IExamVersionRepository {
  save(version: ExamVersion): Promise<CertificationServiceResult<ExamVersion>>;
  update(
    versionId: string,
    patch: Partial<ExamVersion>
  ): Promise<CertificationServiceResult<ExamVersion>>;
  findById(versionId: string): Promise<CertificationServiceResult<ExamVersion | null>>;
  findByCertification(
    certificationId: string
  ): Promise<CertificationServiceResult<ExamVersion[]>>;
  findCurrent(
    certificationId: string
  ): Promise<CertificationServiceResult<ExamVersion | null>>;
  search(
    query: ExamVersionQuery
  ): Promise<CertificationServiceResult<PaginatedResult<ExamVersion>>>;
  delete(versionId: string): Promise<CertificationServiceResult<void>>;
}

/** Language persistence contract. */
export interface ILanguageRepository {
  save(language: Language): Promise<CertificationServiceResult<Language>>;
  update(
    languageId: string,
    patch: Partial<Language>
  ): Promise<CertificationServiceResult<Language>>;
  findById(languageId: string): Promise<CertificationServiceResult<Language | null>>;
  findByCode(code: string): Promise<CertificationServiceResult<Language | null>>;
  findAll(): Promise<CertificationServiceResult<Language[]>>;
  delete(languageId: string): Promise<CertificationServiceResult<void>>;
}

/** Prerequisite persistence contract. */
export interface IPrerequisiteRepository {
  save(prerequisite: Prerequisite): Promise<CertificationServiceResult<Prerequisite>>;
  update(
    prerequisiteId: string,
    patch: Partial<Prerequisite>
  ): Promise<CertificationServiceResult<Prerequisite>>;
  findById(
    prerequisiteId: string
  ): Promise<CertificationServiceResult<Prerequisite | null>>;
  findByCertification(
    certificationId: string
  ): Promise<CertificationServiceResult<Prerequisite[]>>;
  search(
    query: PrerequisiteQuery
  ): Promise<CertificationServiceResult<PaginatedResult<Prerequisite>>>;
  delete(prerequisiteId: string): Promise<CertificationServiceResult<void>>;
}

/** Learning outcome persistence contract. */
export interface ILearningOutcomeRepository {
  save(outcome: LearningOutcome): Promise<CertificationServiceResult<LearningOutcome>>;
  update(
    outcomeId: string,
    patch: Partial<LearningOutcome>
  ): Promise<CertificationServiceResult<LearningOutcome>>;
  findById(outcomeId: string): Promise<CertificationServiceResult<LearningOutcome | null>>;
  findByCertification(
    certificationId: string
  ): Promise<CertificationServiceResult<LearningOutcome[]>>;
  search(
    query: LearningOutcomeQuery
  ): Promise<CertificationServiceResult<PaginatedResult<LearningOutcome>>>;
  delete(outcomeId: string): Promise<CertificationServiceResult<void>>;
}

/** Composite store aggregating namespaced certification management repositories. */
export interface ICertificationManagementStore {
  providers: IProviderRepository;
  programs: IProgramRepository;
  certifications: ICertificationRepository;
  domains: IDomainRepository;
  topics: ITopicRepository;
  chapters: IChapterRepository;
  lessons: ILessonRepository;
  learningPaths: ILearningPathRepository;
  examBlueprints: IExamBlueprintRepository;
  examVersions: IExamVersionRepository;
  languages: ILanguageRepository;
  prerequisites: IPrerequisiteRepository;
  learningOutcomes: ILearningOutcomeRepository;
}
