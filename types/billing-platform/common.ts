/**
 * Enterprise Billing Platform — shared value objects and base types.
 */

import type { CurrencyCode, TaxStrategy } from "./enums";

/** Opaque entity identifier. */
export type EntityId = string;

/** ISO 8601 timestamp string. */
export type IsoTimestamp = string;

/** Monetary amount with currency. */
export type Money = {
  amount: number;
  currency: CurrencyCode;
};

/** Audit timestamps present on all persisted entities. */
export type AuditTimestamps = {
  createdAt: IsoTimestamp;
  updatedAt: IsoTimestamp;
  deletedAt?: IsoTimestamp | null;
};

/** Enterprise metadata bag for extensibility. */
export type EnterpriseMetadata = Record<string, unknown>;

/** Billing address for tax calculation. */
export type BillingAddress = {
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  postalCode: string;
  country: string;
};

/** Tax line item on an invoice. */
export type TaxLine = {
  name: string;
  rate: number;
  amount: Money;
  strategy: TaxStrategy;
  jurisdiction?: string;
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

/** Customer reference — links billing to auth user without coupling. */
export type CustomerRef = {
  userId: EntityId;
  email?: string;
  name?: string;
  billingAddress?: BillingAddress;
  taxId?: string;
  metadata?: EnterpriseMetadata;
};

/** Provider external reference for reconciliation. */
export type ProviderRef = {
  provider: import("./enums").PaymentProvider;
  externalId: string;
  externalCustomerId?: string;
};
