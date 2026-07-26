/**
 * Enterprise Certification Management — shared utilities.
 */

import { randomUUID } from "crypto";

import type {
  BaseListQuery,
  PaginatedResult,
} from "@/types/certification-management";
import {
  CertificationErrorCode,
  type CertificationServiceError,
  type CertificationServiceResult,
} from "@/types/certification-management";

export function createServiceError(
  code: string,
  message: string,
  details?: Record<string, unknown>
): CertificationServiceError {
  return { code, message, details };
}

export function success<T>(data: T): CertificationServiceResult<T> {
  return { success: true, data };
}

export function failure<T>(error: CertificationServiceError): CertificationServiceResult<T> {
  return { success: false, error };
}

export function generateEntityId(): string {
  return randomUUID();
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function paginate<T>(
  items: T[],
  query: BaseListQuery = {}
): PaginatedResult<T> {
  const page = Math.max(1, query.page ?? 1);
  const pageSize = Math.max(1, query.pageSize ?? 20);
  const start = (page - 1) * pageSize;
  const slice = items.slice(start, start + pageSize);

  return {
    items: slice,
    total: items.length,
    page,
    pageSize,
    hasMore: start + pageSize < items.length,
  };
}

export function notFound<T>(entity: string, id: string): CertificationServiceResult<T> {
  return failure({
    code: CertificationErrorCode.NOT_FOUND,
    message: `${entity} not found: ${id}`,
    details: { id },
  });
}

export function validationFailed<T>(
  message: string,
  details?: Record<string, unknown>
): CertificationServiceResult<T> {
  return failure({
    code: CertificationErrorCode.VALIDATION_FAILED,
    message,
    details,
  });
}

export function applySort<T extends Record<string, unknown>>(
  items: T[],
  sortBy?: string,
  sortDirection: "asc" | "desc" = "asc"
): T[] {
  if (!sortBy) return items;

  return [...items].sort((a, b) => {
    const aVal = a[sortBy];
    const bVal = b[sortBy];
    if (aVal === bVal) return 0;
    if (aVal == null) return 1;
    if (bVal == null) return -1;
    const cmp = aVal < bVal ? -1 : 1;
    return sortDirection === "desc" ? -cmp : cmp;
  });
}

export function matchesSearch(value: string | undefined, term: string): boolean {
  if (!value) return false;
  return value.toLowerCase().includes(term.toLowerCase());
}

export { CertificationErrorCode };
