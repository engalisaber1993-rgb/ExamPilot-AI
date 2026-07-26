/**
 * Enterprise Certification Management — query and filter types.
 */

import type { EntityId } from "./common";
import type {
  CertificationDifficulty,
  CertificationStatus,
  ProviderType,
  SupportedLanguageCode,
} from "./enums";

/** Pagination parameters for list queries. */
export type PaginationParams = {
  page?: number;
  pageSize?: number;
};

/** Sort direction for list queries. */
export type SortDirection = "asc" | "desc";

/** Base list query with pagination and sorting. */
export type BaseListQuery = PaginationParams & {
  sortBy?: string;
  sortDirection?: SortDirection;
  search?: string;
};

/** Certification list/filter query. */
export type CertificationQuery = BaseListQuery & {
  providerId?: EntityId;
  programId?: EntityId;
  status?: CertificationStatus | CertificationStatus[];
  difficulty?: CertificationDifficulty | CertificationDifficulty[];
  language?: SupportedLanguageCode;
  tags?: string[];
  keywords?: string[];
};

/** Provider list/filter query. */
export type ProviderQuery = BaseListQuery & {
  type?: ProviderType | ProviderType[];
  status?: CertificationStatus | CertificationStatus[];
};

/** Program list/filter query. */
export type ProgramQuery = BaseListQuery & {
  providerId?: EntityId;
  certificationId?: EntityId;
  status?: CertificationStatus | CertificationStatus[];
};

/** Domain list/filter query. */
export type DomainQuery = BaseListQuery & {
  certificationId: EntityId;
  status?: CertificationStatus | CertificationStatus[];
};

/** Topic list/filter query. */
export type TopicQuery = BaseListQuery & {
  certificationId?: EntityId;
  domainId?: EntityId;
  status?: CertificationStatus | CertificationStatus[];
};

/** Chapter list/filter query. */
export type ChapterQuery = BaseListQuery & {
  certificationId: EntityId;
  programId?: EntityId;
  status?: CertificationStatus | CertificationStatus[];
};

/** Lesson list/filter query. */
export type LessonQuery = BaseListQuery & {
  certificationId?: EntityId;
  chapterId?: EntityId;
  topicId?: EntityId;
  status?: CertificationStatus | CertificationStatus[];
};

/** Learning path list/filter query. */
export type LearningPathQuery = BaseListQuery & {
  certificationId: EntityId;
  isDefault?: boolean;
  status?: CertificationStatus | CertificationStatus[];
};

/** Exam blueprint list/filter query. */
export type ExamBlueprintQuery = BaseListQuery & {
  certificationId: EntityId;
  isOfficial?: boolean;
  status?: CertificationStatus | CertificationStatus[];
};

/** Exam version list/filter query. */
export type ExamVersionQuery = BaseListQuery & {
  certificationId: EntityId;
  blueprintId?: EntityId;
  isCurrent?: boolean;
};

/** Prerequisite list/filter query. */
export type PrerequisiteQuery = BaseListQuery & {
  certificationId: EntityId;
  type?: import("./enums").PrerequisiteType;
};

/** Learning outcome list/filter query. */
export type LearningOutcomeQuery = BaseListQuery & {
  certificationId: EntityId;
  domainId?: EntityId;
  topicId?: EntityId;
};

/** Paginated list result wrapper. */
export type PaginatedResult<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
};

/** Certification search result with relevance score. */
export type CertificationSearchResult = {
  certificationId: EntityId;
  title: string;
  code: string;
  providerName: string;
  relevanceScore: number;
};
