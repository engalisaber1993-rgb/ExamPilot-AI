/**
 * Enterprise Learning Community Platform — shared value objects and base types.
 */

/** Opaque entity identifier. */
export type EntityId = string;

/** ISO 8601 timestamp string. */
export type IsoTimestamp = string;

/** Audit timestamps present on all persisted entities. */
export type AuditTimestamps = {
  createdAt: IsoTimestamp;
  updatedAt: IsoTimestamp;
  deletedAt?: IsoTimestamp | null;
};

/** Enterprise metadata bag for extensibility. */
export type EnterpriseMetadata = Record<string, unknown>;

/** User reference — links community to auth without coupling. */
export type UserRef = {
  userId: EntityId;
  displayName?: string;
  email?: string;
  avatarUrl?: string;
  metadata?: EnterpriseMetadata;
};

/** Organization reference. */
export type OrganizationRef = {
  organizationId: EntityId;
  name: string;
  slug: string;
  logoUrl?: string;
  metadata?: EnterpriseMetadata;
};

/** Certification reference for topic/certification-scoped communities. */
export type CertificationRef = {
  certificationId: EntityId;
  name?: string;
  slug?: string;
  metadata?: EnterpriseMetadata;
};

/** Topic reference for topic communities. */
export type TopicRef = {
  topicId: EntityId;
  certificationId?: EntityId;
  name?: string;
  slug?: string;
  metadata?: EnterpriseMetadata;
};

/** Learning resource reference — links shared content to platform engines. */
export type LearningResourceRef = {
  resourceId: EntityId;
  resourceType: string;
  engineRef?: string;
  title?: string;
  version?: string;
  metadata?: EnterpriseMetadata;
};

/** Pagination parameters. */
export type PaginationParams = {
  page?: number;
  pageSize?: number;
};

/** Paginated result wrapper. */
export type PaginatedResult<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasMore: boolean;
};

/** Sort direction. */
export const SortDirection = {
  ASC: "asc",
  DESC: "desc",
} as const;

export type SortDirection = (typeof SortDirection)[keyof typeof SortDirection];

/** Base list query. */
export type BaseListQuery = PaginationParams & {
  sortBy?: string;
  sortDirection?: SortDirection;
};

/** Localized text for community content. */
export type LocalizedText = {
  locale: string;
  title: string;
  body?: string;
  summary?: string;
};

/** Mention target within content. */
export type MentionRef = {
  userId: EntityId;
  displayName?: string;
  offset?: number;
  length?: number;
};

/** Hashtag reference embedded in content. */
export type HashtagRef = {
  tag: string;
  tagId?: EntityId;
  offset?: number;
  length?: number;
};

/** Vote tally for questions and answers. */
export type VoteTally = {
  upvotes: number;
  downvotes: number;
  score: number;
  voterCount: number;
};

/** XP and level snapshot for rankings. */
export type XPSnapshot = {
  totalXp: number;
  weeklyXp: number;
  monthlyXp: number;
  level: number;
  rank?: number;
};
