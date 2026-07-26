/**
 * Enterprise Question Engine — Question service.
 * Presentation, localization, bilingual display, and answer validation.
 */

import type {
  AnswerEvaluation,
  EnterpriseQuestion,
  IQuestionService,
  LanguageConfig,
  QuestionRef,
  QuestionServiceResult,
} from "@/types/question-engine";
import { QuestionErrorCode } from "@/types/question-engine";
import { resolveTextDirection } from "@/types/question-engine";
import { questionBankService } from "./question-bank.service";
import { createServiceError, normalizeAnswer, success, failure } from "./utils/question.utils";

export function createQuestionService(
  bank = questionBankService
): IQuestionService {
  return {
    async getForDisplay(questionId, language) {
      const result = await bank.getById(questionId);
      if (!result.success) return result;
      return success(localizeQuestion(result.data, language));
    },

    validateAnswer(question, answer) {
      const normalizedSubmitted = normalizeAnswer(answer);
      const normalizedCorrect = normalizeAnswer(question.correctAnswer);
      const isCorrect = normalizedSubmitted === normalizedCorrect;

      return success({
        questionId: question.id,
        isCorrect,
        pointsEarned: isCorrect ? question.points : 0,
        maxPoints: question.points,
        partialCredit: isCorrect ? 1 : 0,
        feedback: isCorrect
          ? question.explanationSet.correctExplanation || question.explanation
          : undefined,
      } satisfies AnswerEvaluation);
    },

    localizeQuestion,
    toRef,
  };
}

export function localizeQuestion(
  question: EnterpriseQuestion,
  language: LanguageConfig
): EnterpriseQuestion {
  const displayLang = language.displayLanguage;
  const showBilingual = language.bilingualMode;

  const localizedQuestion =
    displayLang !== question.originalLanguage && question.localizedQuestion
      ? showBilingual
        ? `${question.originalQuestion}\n\n---\n\n${question.localizedQuestion}`
        : question.localizedQuestion
      : question.originalQuestion;

  const localizedChoices =
    question.localizedChoices && displayLang !== question.originalLanguage
      ? question.localizedChoices.map((choice, index) => {
          const original = question.originalChoices[index];
          if (!original) return choice;
          if (showBilingual && choice.localizedText) {
            return {
              ...choice,
              localizedText: `${original.originalText}\n${choice.localizedText}`,
            };
          }
          return choice;
        })
      : question.originalChoices;

  return {
    ...question,
    currentLanguage: displayLang,
    localizedQuestion,
    localizedChoices,
    metadata: {
      ...question.metadata,
      displayDirection: resolveTextDirection(displayLang),
      originalDirection: resolveTextDirection(question.originalLanguage),
      bilingualMode: showBilingual,
    },
  };
}

export function toRef(question: EnterpriseQuestion): QuestionRef {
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

export const questionService = createQuestionService();
