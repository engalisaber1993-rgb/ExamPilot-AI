/**
 * Enterprise Identity Platform — shared utilities.
 */

import { createHash, randomBytes, randomUUID } from "node:crypto";

import type { PaginatedResult } from "@/types/identity-platform";

export function generateSecureToken(bytes = 32): string {
  return randomBytes(bytes).toString("hex");
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function paginate<T>(
  items: T[],
  page = 1,
  pageSize = 20
): PaginatedResult<T> {
  const safePage = Math.max(1, page);
  const safePageSize = Math.max(1, Math.min(pageSize, 100));
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / safePageSize));
  const start = (safePage - 1) * safePageSize;

  return {
    items: items.slice(start, start + safePageSize),
    total,
    page: safePage,
    pageSize: safePageSize,
    totalPages,
  };
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 128);
}

export function sessionExpiresAt(days = 30): Date {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}

export function tokenExpiresAt(hours = 24): Date {
  return new Date(Date.now() + hours * 60 * 60 * 1000);
}

export function newFamilyId(): string {
  return randomUUID();
}

export function parseJsonRecord(value: unknown): Record<string, unknown> | null {
  if (value === null || value === undefined) {
    return null;
  }
  if (typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return null;
}
