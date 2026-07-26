/**
 * Enterprise Billing Platform — shared utilities.
 */

import { randomUUID } from "crypto";

import type { BaseListQuery, Money, PaginatedResult } from "@/types/billing-platform";
import {
  BillingErrorCode,
  BillingInterval,
  CurrencyCode,
  type BillingServiceError,
  type BillingServiceResult,
} from "@/types/billing-platform";

export function createServiceError(
  code: string,
  message: string,
  details?: Record<string, unknown>
): BillingServiceError {
  return { code, message, details };
}

export function success<T>(data: T): BillingServiceResult<T> {
  return { success: true, data };
}

export function failure<T>(error: BillingServiceError): BillingServiceResult<T> {
  return { success: false, error };
}

export function generateEntityId(): string {
  return randomUUID();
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

export function notFound(entity: string, id: string): BillingServiceResult<never> {
  return failure({
    code: BillingErrorCode.NOT_FOUND,
    message: `${entity} not found: ${id}`,
  });
}

export function validationFailed(
  message: string,
  details?: Record<string, unknown>
): BillingServiceResult<never> {
  return failure({
    code: BillingErrorCode.VALIDATION_FAILED,
    message,
    details,
  });
}

export function createMoney(
  amount: number,
  currency: Money["currency"] = CurrencyCode.USD
): Money {
  return { amount: Math.round(amount * 100) / 100, currency };
}

export function addMoney(a: Money, b: Money): Money {
  if (a.currency !== b.currency) {
    throw new Error(`Currency mismatch: ${a.currency} vs ${b.currency}`);
  }
  return createMoney(a.amount + b.amount, a.currency);
}

export function subtractMoney(a: Money, b: Money): Money {
  if (a.currency !== b.currency) {
    throw new Error(`Currency mismatch: ${a.currency} vs ${b.currency}`);
  }
  return createMoney(Math.max(0, a.amount - b.amount), a.currency);
}

export function multiplyMoney(m: Money, factor: number): Money {
  return createMoney(m.amount * factor, m.currency);
}

export function zeroMoney(currency: Money["currency"] = CurrencyCode.USD): Money {
  return createMoney(0, currency);
}

export function comparePlanTiers(
  a: import("@/types/billing-platform").PlanTier,
  b: import("@/types/billing-platform").PlanTier
): number {
  const order = ["free", "student", "basic", "pro", "premium", "team", "enterprise"];
  return order.indexOf(a) - order.indexOf(b);
}

export function computePeriodEnd(
  start: Date,
  interval: BillingInterval
): Date {
  const end = new Date(start);
  switch (interval) {
    case BillingInterval.MONTHLY:
      end.setMonth(end.getMonth() + 1);
      break;
    case BillingInterval.YEARLY:
      end.setFullYear(end.getFullYear() + 1);
      break;
    case BillingInterval.LIFETIME:
      end.setFullYear(end.getFullYear() + 100);
      break;
  }
  return end;
}

export function generateInvoiceNumber(prefix: string): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = randomUUID().slice(0, 6).toUpperCase();
  return `${prefix}-${ts}-${rand}`;
}

export function generateLicenseKey(): string {
  const segments = Array.from({ length: 4 }, () =>
    randomUUID().replace(/-/g, "").slice(0, 5).toUpperCase()
  );
  return segments.join("-");
}

export function generateEventId(): string {
  return `evt_${randomUUID()}`;
}

export const TIER_ORDER = [
  "free",
  "student",
  "basic",
  "pro",
  "premium",
  "team",
  "enterprise",
] as const;
