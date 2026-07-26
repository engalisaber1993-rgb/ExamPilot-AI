/**
 * Enterprise Question Engine — Question Bank service.
 * CRUD, search, versioning, duplicate detection, and bulk import.
 */

import type {
  DuplicateMatch,
  EnterpriseQuestion,
  IQuestionBankService,
  IQuestionStore,
  QuestionBankQuery,
  QuestionImportMapping,
  QuestionVersion,
  QuestionServiceResult,
} from "@/types/question-engine";
import { DuplicateMatchLevel, QuestionErrorCode } from "@/types/question-engine";
import {
  getAllQuestions,
  getFingerprintIndex,
} from "./store/in-memory-question.store";
import { prismaQuestionStore } from "@/lib/repositories/default-stores";
import {
  computeQuestionFingerprint,
  createServiceError,
  createQuestionSkeleton,
  nowIso,
  success,
  failure,
  textSimilarity,
} from "./utils/question.utils";

export function createQuestionBankService(
  store: IQuestionStore = prismaQuestionStore
): IQuestionBankService {
  return {
    async create(question: EnterpriseQuestion): Promise<QuestionServiceResult<EnterpriseQuestion>> {
      const fingerprint = computeQuestionFingerprint(question);
      const existingId = getFingerprintIndex().get(fingerprint);
      if (existingId) {
        return failure(
          createServiceError(QuestionErrorCode.DUPLICATE, "Duplicate question detected", {
            existingId,
          })
        );
      }
      return store.save(question);
    },

    async update(questionId, patch) {
      const existing = await store.findById(questionId);
      if (!existing.success) return existing;
      if (!existing.data) {
        return failure(createServiceError(QuestionErrorCode.NOT_FOUND, `Question ${questionId} not found`));
      }
      return store.update(questionId, { ...patch, version: existing.data.version + 1, updatedAt: nowIso() });
    },

    async getById(questionId) {
      const result = await store.findById(questionId);
      if (!result.success) return result;
      if (!result.data) {
        return failure(createServiceError(QuestionErrorCode.NOT_FOUND, `Question ${questionId} not found`));
      }
      return success(result.data);
    },

    getByIds: (questionIds) => store.findByIds(questionIds),

    search: (query) => store.search(query),

    delete: (questionId) => store.delete(questionId),

    async createVersion(questionId, changeReason, changedBy) {
      const result = await store.findById(questionId);
      if (!result.success) return result as QuestionServiceResult<QuestionVersion>;
      if (!result.data) {
        return failure(createServiceError(QuestionErrorCode.NOT_FOUND, `Question ${questionId} not found`));
      }

      const version: QuestionVersion = {
        questionId,
        version: result.data.version,
        snapshot: result.data,
        changedBy,
        changeReason,
        createdAt: nowIso(),
      };
      await store.saveVersion(version);
      return success(version);
    },

    getVersionHistory: (questionId) => store.getVersions(questionId),

    async detectDuplicates(questionId): Promise<QuestionServiceResult<DuplicateMatch[]>> {
      const target = await store.findById(questionId);
      if (!target.success) return target as QuestionServiceResult<DuplicateMatch[]>;
      if (!target.data) {
        return failure(createServiceError(QuestionErrorCode.NOT_FOUND, `Question ${questionId} not found`));
      }

      const matches: DuplicateMatch[] = [];
      const targetFingerprint = computeQuestionFingerprint(target.data);

      for (const candidate of getAllQuestions()) {
        if (candidate.id === questionId) continue;

        const candidateFingerprint = computeQuestionFingerprint(candidate);
        if (candidateFingerprint === targetFingerprint) {
          matches.push({
            questionId,
            matchedQuestionId: candidate.id,
            similarity: 1,
            matchLevel: DuplicateMatchLevel.EXACT,
            matchedFields: ["question", "choices", "answer"],
          });
          continue;
        }

        const similarity = textSimilarity(target.data.originalQuestion, candidate.originalQuestion);
        if (similarity >= 0.85) {
          matches.push({
            questionId,
            matchedQuestionId: candidate.id,
            similarity,
            matchLevel: similarity >= 0.95 ? DuplicateMatchLevel.HIGH : DuplicateMatchLevel.MEDIUM,
            matchedFields: ["question"],
          });
        }
      }

      return success(matches.sort((a, b) => b.similarity - a.similarity));
    },

    async importQuestions(questions, mapping?) {
      let imported = 0;
      let skipped = 0;
      const errors: string[] = [];

      for (const raw of questions) {
        const question = mapping
          ? applyImportMapping(raw, mapping)
          : raw;

        const result = await store.save(question);
        if (result.success) imported++;
        else {
          if (result.error.code === QuestionErrorCode.DUPLICATE) skipped++;
          else errors.push(`${question.id}: ${result.error.message}`);
        }
      }

      return success({ imported, skipped, errors });
    },

    count: (query) => store.count(query),
  };
}

function applyImportMapping(
  question: EnterpriseQuestion,
  mapping: QuestionImportMapping
): EnterpriseQuestion {
  return createQuestionSkeleton({
    ...question,
    originalLanguage: question.originalLanguage || mapping.defaultLanguage,
    currentLanguage: question.currentLanguage || mapping.defaultLanguage,
    context: { ...mapping.defaultContext, ...question.context },
    visibility: question.visibility ?? mapping.defaultVisibility,
    source: question.source ?? mapping.defaultSource,
  });
}

export const questionBankService = createQuestionBankService();
