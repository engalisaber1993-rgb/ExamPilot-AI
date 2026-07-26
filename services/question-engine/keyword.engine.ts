/**
 * Enterprise Question Engine — Keyword engine.
 */

import type {
  IKeywordEngine,
  IQuestionStore,
  KeywordExtractionInput,
  KeywordSearchQuery,
  QuestionKeywordSet,
  QuestionServiceResult,
} from "@/types/question-engine";
import { QuestionErrorCode } from "@/types/question-engine";
import { prismaQuestionStore } from "@/lib/repositories/default-stores";
import { createServiceError, success, failure } from "./utils/question.utils";

export function createKeywordEngine(
  store: IQuestionStore = prismaQuestionStore
): IKeywordEngine {
  return {
    async getKeywords(questionId) {
      const result = await store.findById(questionId);
      if (!result.success) return result as QuestionServiceResult<QuestionKeywordSet>;
      if (!result.data) {
        return failure(createServiceError(QuestionErrorCode.NOT_FOUND, `Question ${questionId} not found`));
      }
      return success(result.data.keywordSet);
    },

    async search(query) {
      const searchResult = await store.search({
        certification: query.certification,
        topic: query.topic,
        search: query.keyword,
        limit: query.limit ?? 20,
      });
      if (!searchResult.success) return searchResult as QuestionServiceResult<import("@/types/question-engine").KeywordSearchResult[]>;

      const results: import("@/types/question-engine").KeywordSearchResult[] = [];
      for (const ref of searchResult.data.items) {
        const q = await store.findById(ref.id);
        if (!q.success || !q.data) continue;
        if (query.conceptLink && q.data.keywordSet.conceptLink !== query.conceptLink) continue;
        results.push({
          questionId: ref.id,
          keyword: q.data.keywordSet.keyword,
          memoryTrigger: q.data.keywordSet.memoryTrigger,
          topic: q.data.context.topic,
          relevance: q.data.qualityScore ?? 50,
        });
      }
      return success(results);
    },

    async enrich(input) {
      const keyword = extractPrimaryKeyword(input.questionText);
      const keywordSet: QuestionKeywordSet = {
        keyword,
        memoryTrigger: `Remember: ${keyword}`,
        quickRecall: input.questionText.slice(0, 80),
        conceptLink: input.topic,
        commonMistake: undefined,
        examTip: undefined,
      };
      return success({ questionId: input.questionId, keywordSet, confidence: 0.6 });
    },

    async updateKeywords(questionId, keywordSet) {
      const result = await store.update(questionId, { keywordSet });
      if (!result.success) return result as QuestionServiceResult<void>;
      return success(undefined);
    },
  };
}

function extractPrimaryKeyword(text: string): string {
  const words = text.split(/\s+/).filter((w) => w.length > 4);
  return words[0]?.replace(/[^\w]/g, "") ?? "concept";
}

export const keywordEngine = createKeywordEngine();
