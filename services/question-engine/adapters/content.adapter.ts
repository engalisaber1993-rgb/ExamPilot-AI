/**
 * Enterprise Question Engine — Content Engine adapter.
 * Maps Universal Content Engine question payloads to EnterpriseQuestion.
 */

import type { Question as ContentQuestion } from "@/types/content";
import type {
  ContentQuestionImportInput,
  EnterpriseQuestion,
  IContentQuestionAdapter,
  UploadQuestionImportInput,
} from "@/types/question-engine";
import { QuestionSource, QuestionType, QuestionVisibility } from "@/types/question-engine";
import { createQuestionSkeleton, emptyExplanationSet, emptyKeywordSet, generateQuestionId } from "../utils/question.utils";

const FORMAT_MAP: Record<string, string> = {
  multiple_choice: QuestionType.MULTIPLE_CHOICE,
  true_false: QuestionType.TRUE_FALSE,
  short_answer: QuestionType.FILL_BLANK,
  essay: QuestionType.ESSAY,
  fill_blank: QuestionType.FILL_BLANK,
  matching: QuestionType.MATCHING,
};

export function createContentQuestionAdapter(): IContentQuestionAdapter {
  return {
    fromContentQuestion(input: ContentQuestionImportInput): EnterpriseQuestion {
      const q = input.contentQuestion;
      const choices = (q.options ?? []).map((text, index) => ({
        id: generateQuestionId(),
        sortOrder: index,
        isCorrect: Array.isArray(q.correctAnswer)
          ? q.correctAnswer.includes(text)
          : q.correctAnswer === text,
        originalText: text,
      }));

      return createQuestionSkeleton({
        originalQuestion: q.stem,
        type: (FORMAT_MAP[q.format] ?? QuestionType.SINGLE_CHOICE) as import("@/types/question-engine").QuestionType,
        originalChoices: choices,
        correctAnswer: Array.isArray(q.correctAnswer)
          ? q.correctAnswer
          : typeof q.correctAnswer === "string"
            ? q.correctAnswer
            : JSON.stringify(q.correctAnswer),
        difficulty: mapDifficulty(q.difficulty),
        explanation: q.explanation,
        keywordSet: {
          ...emptyKeywordSet(),
          keyword: q.tags[0] ?? "",
          quickRecall: q.stem.slice(0, 80),
        },
        explanationSet: {
          ...emptyExplanationSet(),
          correctExplanation: q.explanation ?? "",
        },
        context: {
          program: input.programId,
          programName: input.programName,
          course: q.courseId,
          topic: q.topicId,
        },
        tags: q.tags,
        source: QuestionSource.IMPORTED,
        visibility: QuestionVisibility.COMMUNITY,
        originalLanguage: input.language,
        currentLanguage: input.language,
      });
    },

    fromUploadExtraction(input: UploadQuestionImportInput): EnterpriseQuestion[] {
      const count = input.extraction.count ?? 0;
      if (count === 0) return [];

      return Array.from({ length: Math.min(count, 10) }, (_, i) =>
        createQuestionSkeleton({
          originalQuestion: `Imported question ${i + 1} from upload ${input.uploadId}`,
          type: QuestionType.SINGLE_CHOICE,
          originalChoices: [],
          correctAnswer: "",
          context: {
            program: input.programId,
            programName: input.programName,
            certification: input.programId,
          },
          source: QuestionSource.UPLOAD,
          visibility: QuestionVisibility.PRIVATE,
          originalLanguage: input.originalLanguage,
          currentLanguage: input.language,
          metadata: { uploadId: input.uploadId, questionIds: input.extraction.questionIds },
        })
      );
    },

    toContentQuestion(question: EnterpriseQuestion): ContentQuestion {
      return {
        id: question.id,
        topicId: question.context.topic ?? "",
        courseId: question.context.course ?? "",
        stem: question.originalQuestion,
        format: reverseFormatMap(question.type),
        options: question.originalChoices.map((c) => c.originalText),
        correctAnswer: normalizeContentAnswer(question.correctAnswer),
        explanation: question.explanation ?? question.explanationSet.correctExplanation,
        difficulty: question.difficulty as import("@/types/content").DifficultyLevel,
        tags: question.tags,
      };
    },
  };
}

function normalizeContentAnswer(
  answer: string | string[] | Record<string, string>
): string | string[] {
  if (typeof answer === "string" || Array.isArray(answer)) return answer;
  return Object.entries(answer).map(([k, v]) => `${k}:${v}`);
}

function mapDifficulty(level: string): import("@/types/question-engine").QuestionDifficulty {
  const map: Record<string, import("@/types/question-engine").QuestionDifficulty> = {
    easy: "easy",
    medium: "medium",
    hard: "hard",
  };
  return map[level] ?? "medium";
}

function reverseFormatMap(type: string): import("@/types/content").QuestionFormat {
  const map: Record<string, import("@/types/content").QuestionFormat> = {
    [QuestionType.MULTIPLE_CHOICE]: "multiple_choice",
    [QuestionType.TRUE_FALSE]: "true_false",
    [QuestionType.FILL_BLANK]: "fill_blank",
    [QuestionType.ESSAY]: "essay",
    [QuestionType.MATCHING]: "matching",
  };
  return map[type] ?? "multiple_choice";
}

export const contentQuestionAdapter = createContentQuestionAdapter();
