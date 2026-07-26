/**
 * Enterprise Learning Community Platform — shared utilities.
 */

import { randomUUID } from "crypto";

import type { BaseListQuery, PaginatedResult, VoteTally, XPSnapshot } from "@/types/community-platform";
import {
  CommunityErrorCode,
  type CommunityServiceError,
  type CommunityServiceResult,
  ExpertLevel,
} from "@/types/community-platform";

export function createServiceError(
  code: string,
  message: string,
  details?: Record<string, unknown>
): CommunityServiceError {
  return { code, message, details };
}

export function success<T>(data: T): CommunityServiceResult<T> {
  return { success: true, data };
}

export function failure<T>(error: CommunityServiceError): CommunityServiceResult<T> {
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

export function notFound(entity: string, id: string): CommunityServiceResult<never> {
  return failure({
    code: CommunityErrorCode.NOT_FOUND,
    message: `${entity} not found: ${id}`,
  });
}

export function validationFailed(
  message: string,
  details?: Record<string, unknown>
): CommunityServiceResult<never> {
  return failure({
    code: CommunityErrorCode.VALIDATION_FAILED,
    message,
    details,
  });
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function emptyVoteTally(): VoteTally {
  return { upvotes: 0, downvotes: 0, score: 0, voterCount: 0 };
}

export function computeVoteTally(votes: { direction: "up" | "down" }[]): VoteTally {
  const upvotes = votes.filter((v) => v.direction === "up").length;
  const downvotes = votes.filter((v) => v.direction === "down").length;
  return {
    upvotes,
    downvotes,
    score: upvotes - downvotes,
    voterCount: votes.length,
  };
}

export function emptyXpSnapshot(): XPSnapshot {
  return { totalXp: 0, weeklyXp: 0, monthlyXp: 0, level: 1 };
}

export function resolveExpertLevel(score: number): ExpertLevel {
  if (score >= 10000) return ExpertLevel.AUTHORITY;
  if (score >= 5000) return ExpertLevel.EXPERT;
  if (score >= 2000) return ExpertLevel.SPECIALIST;
  if (score >= 500) return ExpertLevel.PRACTITIONER;
  if (score >= 100) return ExpertLevel.LEARNER;
  return ExpertLevel.NOVICE;
}

export function extractHashtags(body: string): string[] {
  const matches = body.match(/#[\w-]+/g) ?? [];
  return [...new Set(matches.map((m) => m.slice(1).toLowerCase()))];
}

export function extractMentionUserIds(body: string): string[] {
  const matches = body.match(/@[\w-]+/g) ?? [];
  return [...new Set(matches.map((m) => m.slice(1)))];
}

export function computeLevel(totalXp: number): number {
  return Math.max(1, Math.floor(Math.sqrt(totalXp / 10)));
}
