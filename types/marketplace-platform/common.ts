/**
 * Enterprise Marketplace Platform — shared value objects and base types.
 */

import type { MarketplaceCurrencyCode } from "./enums";

/** Opaque entity identifier. */
export type EntityId = string;

/** ISO 8601 timestamp string. */
export type IsoTimestamp = string;

/** Monetary amount with currency. */
export type Money = {
  amount: number;
  currency: MarketplaceCurrencyCode;
};

/** Audit timestamps present on all persisted entities. */
export type AuditTimestamps = {
  createdAt: IsoTimestamp;
  updatedAt: IsoTimestamp;
  deletedAt?: IsoTimestamp | null;
};

/** Enterprise metadata bag for extensibility. */
export type EnterpriseMetadata = Record<string, unknown>;

/** User reference — links marketplace to auth without coupling. */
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

/** Localized text for marketplace content. */
export type LocalizedText = {
  locale: string;
  title: string;
  description?: string;
  shortDescription?: string;
};

/** Content resource reference — links product to platform content engines. */
export type ContentResourceRef = {
  resourceId: EntityId;
  resourceType: string;
  engineRef?: string;
  version?: string;
  metadata?: EnterpriseMetadata;
};

/** Revenue share split definition. */
export type RevenueShareSplit = {
  sellerId: EntityId;
  percentage: number;
  role: "creator" | "publisher" | "platform" | "affiliate";
};
