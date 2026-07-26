/**
 * Enterprise Production Readiness Platform — shared utilities.
 */

import { randomUUID } from "crypto";

import type { BaseListQuery, PaginatedResult } from "@/types/production-platform";
import {
  ProductionErrorCode,
  type ProductionServiceError,
  type ProductionServiceResult,
} from "@/types/production-platform";

export function createServiceError(
  code: string,
  message: string,
  details?: Record<string, unknown>
): ProductionServiceError {
  return { code, message, details };
}

export function success<T>(data: T): ProductionServiceResult<T> {
  return { success: true, data };
}

export function failure<T>(error: ProductionServiceError): ProductionServiceResult<T> {
  return { success: false, error };
}

export function generateEntityId(): string {
  return randomUUID();
}

export function generateEventId(): string {
  return randomUUID();
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function paginate<T>(items: T[], query: BaseListQuery = {}): PaginatedResult<T> {
  const page = Math.max(1, query.page ?? 1);
  const pageSize = Math.max(1, query.pageSize ?? 20);
  const start = (page - 1) * pageSize;
  const slice = items.slice(start, start + pageSize);
  const totalPages = Math.ceil(items.length / pageSize) || 1;

  return {
    items: slice,
    total: items.length,
    page,
    pageSize,
    totalPages,
    hasMore: page < totalPages,
  };
}

export function notFound(entity: string, id: string): ProductionServiceResult<never> {
  return failure({
    code: ProductionErrorCode.NOT_FOUND,
    message: `${entity} not found: ${id}`,
  });
}

const startTime = Date.now();

export function getUptimeSeconds(): number {
  return Math.floor((Date.now() - startTime) / 1000);
}

export function getStartTime(): string {
  return new Date(startTime).toISOString();
}
