/**
 * Enterprise AI Marketplace — shared utilities.
 */

import { randomUUID } from "crypto";

import type { BaseListQuery, Money, PaginatedResult } from "@/types/enterprise-ai-marketplace";
import {
  EamCurrencyCode,
  EamErrorCode,
  type EamServiceError,
  type EamServiceResult,
} from "@/types/enterprise-ai-marketplace";

export function eamSuccess<T>(data: T): EamServiceResult<T> {
  return { success: true, data };
}

export function eamFailure<T>(error: EamServiceError): EamServiceResult<T> {
  return { success: false, error };
}

export function eamNotFound(entity: string, id: string): EamServiceResult<never> {
  return eamFailure({
    code: EamErrorCode.NOT_FOUND,
    message: `${entity} not found: ${id}`,
  });
}

export function eamValidation(message: string, details?: Record<string, unknown>): EamServiceResult<never> {
  return eamFailure({
    code: EamErrorCode.VALIDATION_FAILED,
    message,
    details,
  });
}

export function generateEamId(): string {
  return randomUUID();
}

export function generateLicenseKey(): string {
  return `EAM-${randomUUID().replace(/-/g, "").slice(0, 16).toUpperCase()}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function paginateEam<T>(items: T[], query: BaseListQuery = {}): PaginatedResult<T> {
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

export function createMoney(amount: number, currency: keyof typeof EamCurrencyCode = "USD"): Money {
  return { amount, currency: EamCurrencyCode[currency] };
}

export function zeroMoney(currency: keyof typeof EamCurrencyCode = "USD"): Money {
  return createMoney(0, currency);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value * 100) / 100));
}
