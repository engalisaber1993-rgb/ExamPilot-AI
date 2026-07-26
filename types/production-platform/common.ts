/**
 * Enterprise Production Readiness Platform — shared common types.
 */

export type EntityId = string;
export type IsoTimestamp = string;

export type AuditTimestamps = {
  createdAt: IsoTimestamp;
  updatedAt: IsoTimestamp;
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

export type SortDirection = "asc" | "desc";

export type BaseListQuery = PaginationParams & {
  sortBy?: string;
  sortDirection?: SortDirection;
};

export type EnvironmentName = "development" | "staging" | "production" | "test";

export type ServiceHealthStatus = "healthy" | "degraded" | "unhealthy" | "unknown";

export type LogLevel = "debug" | "info" | "warn" | "error" | "fatal";

export type MetricType = "counter" | "gauge" | "histogram" | "summary";

export type DeploymentTarget = "docker" | "kubernetes" | "vercel" | "bare-metal";
