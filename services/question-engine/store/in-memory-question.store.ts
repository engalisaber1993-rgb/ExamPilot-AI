/**
 * Enterprise Question Engine — in-memory question store.
 * Replace with Prisma-backed persistence in production.
 */

import type {
  EnterpriseQuestion,
  IQuestionStore,
  QuestionBankQuery,
  QuestionBankResult,
  QuestionRef,
  QuestionVersion,
  QuestionServiceResult,
} from "@/types/question-engine";
import { QuestionErrorCode } from "@/types/question-engine";
import {
  computeQuestionFingerprint,
  createServiceError,
  success,
  failure,
} from "../utils/question.utils";

const questionStore = new Map<string, EnterpriseQuestion>();
const versionStore = new Map<string, QuestionVersion[]>();
const fingerprintIndex = new Map<string, string>();

function toRef(question: EnterpriseQuestion): QuestionRef {
  return {
    id: question.id,
    version: question.version,
    type: question.type,
    difficulty: question.difficulty,
    topic: question.context.topic,
    domain: question.context.domain,
    tags: question.tags,
    verified: question.verified,
    official: question.official,
  };
}

function matchesQuery(question: EnterpriseQuestion, query: QuestionBankQuery): boolean {
  if (query.certification && question.context.certification !== query.certification) return false;
  if (query.program && question.context.program !== query.program) return false;
  if (query.course && question.context.course !== query.course) return false;
  if (query.topic && question.context.topic !== query.topic) return false;
  if (query.subtopic && question.context.subtopic !== query.subtopic) return false;
  if (query.domain && question.context.domain !== query.domain) return false;
  if (query.author && question.author !== query.author) return false;
  if (query.verified !== undefined && question.verified !== query.verified) return false;
  if (query.official !== undefined && question.official !== query.official) return false;
  if (query.minQualityScore !== undefined) {
    if ((question.qualityScore ?? 0) < query.minQualityScore) return false;
  }
  if (query.language && question.originalLanguage !== query.language && question.currentLanguage !== query.language) {
    return false;
  }

  if (query.type) {
    const types = Array.isArray(query.type) ? query.type : [query.type];
    if (!types.includes(question.type)) return false;
  }
  if (query.difficulty) {
    const levels = Array.isArray(query.difficulty) ? query.difficulty : [query.difficulty];
    if (!levels.includes(question.difficulty)) return false;
  }
  if (query.source) {
    const sources = Array.isArray(query.source) ? query.source : [query.source];
    if (!sources.includes(question.source)) return false;
  }
  if (query.visibility) {
    const visibilities = Array.isArray(query.visibility) ? query.visibility : [query.visibility];
    if (!visibilities.includes(question.visibility)) return false;
  }
  if (query.tags?.length) {
    if (!query.tags.some((tag) => question.tags.includes(tag))) return false;
  }
  if (query.search) {
    const term = query.search.toLowerCase();
    const haystack = [
      question.originalQuestion,
      question.localizedQuestion,
      question.keywordSet.keyword,
      ...question.tags,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    if (!haystack.includes(term)) return false;
  }
  if (query.relatedToQuestionId) {
    if (!question.relatedQuestionIds.includes(query.relatedToQuestionId)) return false;
  }

  return true;
}

function filterQuestions(query: QuestionBankQuery): EnterpriseQuestion[] {
  return Array.from(questionStore.values()).filter((q) => matchesQuery(q, query));
}

export const inMemoryQuestionStore: IQuestionStore = {
  async save(question: EnterpriseQuestion): Promise<QuestionServiceResult<EnterpriseQuestion>> {
    questionStore.set(question.id, question);
    fingerprintIndex.set(computeQuestionFingerprint(question), question.id);
    return success(question);
  },

  async update(
    questionId: string,
    patch: Partial<EnterpriseQuestion>
  ): Promise<QuestionServiceResult<EnterpriseQuestion>> {
    const existing = questionStore.get(questionId);
    if (!existing) {
      return failure(createServiceError(QuestionErrorCode.NOT_FOUND, `Question ${questionId} not found`));
    }
    const updated = { ...existing, ...patch, id: questionId, updatedAt: new Date().toISOString() };
    questionStore.set(questionId, updated);
    fingerprintIndex.set(computeQuestionFingerprint(updated), questionId);
    return success(updated);
  },

  async findById(questionId: string): Promise<QuestionServiceResult<EnterpriseQuestion | null>> {
    return success(questionStore.get(questionId) ?? null);
  },

  async findByIds(questionIds: string[]): Promise<QuestionServiceResult<EnterpriseQuestion[]>> {
    const items = questionIds
      .map((id) => questionStore.get(id))
      .filter((q): q is EnterpriseQuestion => q !== undefined);
    return success(items);
  },

  async search(query: QuestionBankQuery): Promise<QuestionServiceResult<QuestionBankResult>> {
    const items = filterQuestions(query);
    items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

    const limit = query.limit ?? 50;
    let startIndex = 0;
    if (query.cursor) {
      const cursorIndex = items.findIndex((q) => q.id === query.cursor);
      startIndex = cursorIndex >= 0 ? cursorIndex + 1 : 0;
    }

    const page = items.slice(startIndex, startIndex + limit);
    const refs: QuestionRef[] = page.map(toRef);
    const nextCursor = startIndex + limit < items.length ? page[page.length - 1]?.id : undefined;

    return success({ items: refs, totalCount: items.length, nextCursor });
  },

  async delete(questionId: string): Promise<QuestionServiceResult<void>> {
    const existing = questionStore.get(questionId);
    if (!existing) {
      return failure(createServiceError(QuestionErrorCode.NOT_FOUND, `Question ${questionId} not found`));
    }
    questionStore.delete(questionId);
    versionStore.delete(questionId);
    return success(undefined);
  },

  async saveVersion(version: QuestionVersion): Promise<QuestionServiceResult<void>> {
    const versions = versionStore.get(version.questionId) ?? [];
    versions.push(version);
    versionStore.set(version.questionId, versions);
    return success(undefined);
  },

  async getVersions(questionId: string): Promise<QuestionServiceResult<QuestionVersion[]>> {
    return success(versionStore.get(questionId) ?? []);
  },

  async count(query?: QuestionBankQuery): Promise<QuestionServiceResult<number>> {
    if (!query) return success(questionStore.size);
    return success(filterQuestions(query).length);
  },
};

/** Exposed for duplicate detection in question bank service. */
export function getAllQuestions(): EnterpriseQuestion[] {
  return Array.from(questionStore.values());
}

export function getFingerprintIndex(): Map<string, string> {
  return fingerprintIndex;
}
