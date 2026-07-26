/**
 * Enterprise AI Marketplace — shared value objects and base types.
 */

import type { EamCurrencyCode } from "./enums";

export type EntityId = string;
export type IsoTimestamp = string;

export type Money = {
  amount: number;
  currency: EamCurrencyCode;
};

export type AuditTimestamps = {
  createdAt: IsoTimestamp;
  updatedAt: IsoTimestamp;
  deletedAt?: IsoTimestamp | null;
};

export type EnterpriseMetadata = Record<string, unknown>;

export type ContentResourceRef = {
  resourceId: EntityId;
  resourceType: string;
  engineRef?: string;
  version?: string;
  metadata?: EnterpriseMetadata;
};

export type PaginationParams = {
  page?: number;
  pageSize?: number;
};

export type PaginatedResult<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasMore: boolean;
};

export const SortDirection = {
  ASC: "asc",
  DESC: "desc",
} as const;

export type SortDirection = (typeof SortDirection)[keyof typeof SortDirection];

export type BaseListQuery = PaginationParams & {
  sortBy?: string;
  sortDirection?: SortDirection;
};

export type LocalizedText = {
  locale: string;
  title: string;
  description?: string;
  shortDescription?: string;
};

export type RevenueShareSplit = {
  sellerId: EntityId;
  percentage: number;
  role: "creator" | "publisher" | "platform" | "affiliate";
};
