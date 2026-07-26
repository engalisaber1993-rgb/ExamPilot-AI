/**
 * Shared repository utilities — pagination and JSON parsing.
 */

import { Prisma } from "@/lib/generated/prisma";

export function asJsonValue(value: unknown): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}

export function asNullableJsonValue(
  value: unknown
): Prisma.InputJsonValue | typeof Prisma.JsonNull {
  if (value === null || value === undefined) {
    return Prisma.JsonNull;
  }
  return asJsonValue(value);
}

export type PaginationQuery = {
  page?: number;
  limit?: number;
  offset?: number;
};

export type PaginatedSlice<T> = {
  items: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
};

export function paginateSlice<T>(
  items: T[],
  query?: PaginationQuery
): PaginatedSlice<T> {
  const limit = Math.max(1, query?.limit ?? 20);
  const page = Math.max(1, query?.page ?? 1);
  const offset = query?.offset ?? (page - 1) * limit;
  const slice = items.slice(offset, offset + limit);

  return {
    items: slice,
    total: items.length,
    page,
    limit,
    hasMore: offset + limit < items.length,
  };
}

export function parsePayload<T>(payload: Prisma.JsonValue): T {
  return payload as T;
}

export function cloneEntity<T>(entity: T): T {
  return structuredClone(entity);
}

export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value
  );
}
