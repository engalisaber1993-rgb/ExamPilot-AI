/**
 * Question Engine — Prisma-backed question store.
 */

import { PlatformModule } from "@/lib/generated/prisma";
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
} from "@/services/question-engine/utils/question.utils";

import { createPrismaEntityCollection, findEntityByLookupKey } from "../base/entity-collection";

const questions = createPrismaEntityCollection<EnterpriseQuestion>(
  PlatformModule.QUESTION_ENGINE,
  "question",
  (question) => ({
    ownerId: question.author,
    lookupKey: computeQuestionFingerprint(question),
    status: question.status,
  })
);

type StoredQuestionVersion = QuestionVersion & { id: string };

const versions = createPrismaEntityCollection<StoredQuestionVersion>(
  PlatformModule.QUESTION_ENGINE,
  "question_version",
  (version) => ({
    parentId: version.questionId,
  })
);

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
  if (
    query.language &&
    question.originalLanguage !== query.language &&
    question.currentLanguage !== query.language
  ) {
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

async function filterQuestions(query: QuestionBankQuery): Promise<EnterpriseQuestion[]> {
  const all = await questions.listAll();
  return all.filter((q) => matchesQuery(q, query));
}

export const prismaQuestionStore: IQuestionStore = {
  async save(question: EnterpriseQuestion): Promise<QuestionServiceResult<EnterpriseQuestion>> {
    await questions.save(question);
    return success(question);
  },

  async update(
    questionId: string,
    patch: Partial<EnterpriseQuestion>
  ): Promise<QuestionServiceResult<EnterpriseQuestion>> {
    const existing = await questions.findById(questionId);
    if (!existing) {
      return failure(
        createServiceError(QuestionErrorCode.NOT_FOUND, `Question ${questionId} not found`)
      );
    }
    const updated = { ...existing, ...patch, id: questionId, updatedAt: new Date().toISOString() };
    await questions.save(updated);
    return success(updated);
  },

  async findById(questionId: string): Promise<QuestionServiceResult<EnterpriseQuestion | null>> {
    return success(await questions.findById(questionId));
  },

  async findByIds(questionIds: string[]): Promise<QuestionServiceResult<EnterpriseQuestion[]>> {
    const results: EnterpriseQuestion[] = [];
    for (const id of questionIds) {
      const question = await questions.findById(id);
      if (question) results.push(question);
    }
    return success(results);
  },

  async search(query: QuestionBankQuery): Promise<QuestionServiceResult<QuestionBankResult>> {
    const filtered = await filterQuestions(query);
    filtered.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

    const limit = query.limit ?? 50;
    let startIndex = 0;
    if (query.cursor) {
      const cursorIndex = filtered.findIndex((q) => q.id === query.cursor);
      startIndex = cursorIndex >= 0 ? cursorIndex + 1 : 0;
    }

    const page = filtered.slice(startIndex, startIndex + limit);
    const refs = page.map(toRef);
    const nextCursor = startIndex + limit < filtered.length ? page[page.length - 1]?.id : undefined;

    return success({ items: refs, totalCount: filtered.length, nextCursor });
  },

  async delete(questionId: string): Promise<QuestionServiceResult<void>> {
    await questions.softDelete(questionId);
    return success(undefined);
  },

  async saveVersion(version: QuestionVersion): Promise<QuestionServiceResult<void>> {
    await versions.save({ ...version, id: `${version.questionId}:${version.version}` });
    return success(undefined);
  },

  async getVersions(questionId: string): Promise<QuestionServiceResult<QuestionVersion[]>> {
    const all = await versions.filter((v) => v.questionId === questionId);
    return success(all.map(({ id: _id, ...rest }) => rest));
  },

  async count(query?: QuestionBankQuery): Promise<QuestionServiceResult<number>> {
    const filtered = query ? await filterQuestions(query) : await questions.listAll();
    return success(filtered.length);
  },
};

export async function findQuestionByFingerprint(
  fingerprint: string
): Promise<EnterpriseQuestion | null> {
  return findEntityByLookupKey<EnterpriseQuestion>(
    PlatformModule.QUESTION_ENGINE,
    "question",
    fingerprint
  );
}
