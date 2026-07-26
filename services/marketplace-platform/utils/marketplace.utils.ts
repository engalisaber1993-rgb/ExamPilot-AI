/**
 * Enterprise Marketplace Platform — shared utilities.
 */

import { randomUUID } from "crypto";

import type { BaseListQuery, Money, PaginatedResult } from "@/types/marketplace-platform";
import {
  MarketplaceCurrencyCode,
  MarketplaceErrorCode,
  type MarketplaceServiceError,
  type MarketplaceServiceResult,
} from "@/types/marketplace-platform";

export function createServiceError(
  code: string,
  message: string,
  details?: Record<string, unknown>
): MarketplaceServiceError {
  return { code, message, details };
}

export function success<T>(data: T): MarketplaceServiceResult<T> {
  return { success: true, data };
}

export function failure<T>(error: MarketplaceServiceError): MarketplaceServiceResult<T> {
  return { success: false, error };
}

export function generateEntityId(): string {
  return randomUUID();
}

export function generateEventId(): string {
  return randomUUID();
}

export function generateLicenseKey(): string {
  return `MPL-${randomUUID().replace(/-/g, "").slice(0, 16).toUpperCase()}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function paginate<T>(
  items: T[],
  query: BaseListQuery = {}
): PaginatedResult<T> {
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

export function notFound(entity: string, id: string): MarketplaceServiceResult<never> {
  return failure({
    code: MarketplaceErrorCode.NOT_FOUND,
    message: `${entity} not found: ${id}`,
  });
}

export function validationFailed(
  message: string,
  details?: Record<string, unknown>
): MarketplaceServiceResult<never> {
  return failure({
    code: MarketplaceErrorCode.VALIDATION_FAILED,
    message,
    details,
  });
}

export function createMoney(
  amount: number,
  currency: Money["currency"] = MarketplaceCurrencyCode.USD
): Money {
  return { amount, currency };
}

export function zeroMoney(currency: Money["currency"] = MarketplaceCurrencyCode.USD): Money {
  return { amount: 0, currency };
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function clampRating(rating: number): number {
  return Math.min(5, Math.max(1, Math.round(rating)));
}

export function computeAverageRating(ratings: number[]): number {
  if (ratings.length === 0) return 0;
  const sum = ratings.reduce((acc, r) => acc + r, 0);
  return Math.round((sum / ratings.length) * 10) / 10;
}

export function filterProducts<T extends { status?: string; deletedAt?: string | null }>(
  items: T[]
): T[] {
  return items.filter((item) => !item.deletedAt);
}
