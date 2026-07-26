/**
 * Enterprise AI Tutor Platform — Explanation engine.
 * Builds context-aware why-correct and why-wrong analyses from question data.
 */

import type {
  IExplanationEngine,
  TutorChoiceAnalysis,
} from "@/types/ai-tutor";
import { TutorExplanationDepth } from "@/types/ai-tutor";
import type { EnterpriseQuestion } from "@/types/question-engine";

export function createExplanationEngine(): IExplanationEngine {
  return {
    buildChoiceAnalyses(question, submittedAnswer, depth = TutorExplanationDepth.STANDARD) {
      const explanationSet = question.explanationSet;
      const choices = question.localizedChoices ?? question.originalChoices;

      return choices.map((choice) => {
        const choiceText = choice.localizedText ?? choice.originalText;
        const existingAnalysis = explanationSet.wrongAnswerAnalyses.find(
          (a) => a.choiceId === choice.id
        );

        const isCorrect = choice.isCorrect;
        const isSubmitted =
          submittedAnswer !== undefined &&
          (submittedAnswer === choice.id ||
            submittedAnswer === choiceText ||
            submittedAnswer === choice.originalText);

        let explanation = existingAnalysis?.explanation ?? "";
        let whyWrong = existingAnalysis?.wrongAnswerAnalysis;

        if (isCorrect) {
          explanation =
            explanation ||
            explanationSet.correctExplanation ||
            `Choice "${choiceText}" is correct because it aligns with the key concept: ${question.keywordSet.keyword}.`;
        } else {
          whyWrong =
            whyWrong ||
            `Choice "${choiceText}" is incorrect. ${buildWrongReason(question, choiceText, depth)}`;
          explanation = whyWrong;
        }

        if (isSubmitted && !isCorrect && depth === TutorExplanationDepth.DETAILED) {
          explanation = `You selected "${choiceText}". ${whyWrong ?? explanation}`;
        }

        return {
          choiceId: choice.id,
          choiceText,
          isCorrect,
          explanation,
          whyWrong: isCorrect ? undefined : whyWrong,
        };
      });
    },

    buildWhyCorrect(question, depth = TutorExplanationDepth.STANDARD) {
      const base =
        question.explanationSet.correctExplanation ||
        question.explanation ||
        question.aiExplanation ||
        `The correct answer demonstrates understanding of ${question.keywordSet.keyword}.`;

      if (depth === TutorExplanationDepth.CONCISE) {
        return base.split(".")[0] + ".";
      }

      if (depth === TutorExplanationDepth.DETAILED) {
        const conceptReview = question.explanationSet.conceptReview;
        return conceptReview ? `${base} ${conceptReview}` : base;
      }

      return base;
    },
  };
}

function buildWrongReason(
  question: EnterpriseQuestion,
  choiceText: string,
  depth: TutorExplanationDepth
): string {
  const keyword = question.keywordSet.keyword;
  const commonMistake = question.keywordSet.commonMistake;

  if (depth === TutorExplanationDepth.CONCISE) {
    return `It does not reflect the correct concept (${keyword}).`;
  }

  if (commonMistake) {
    return `"${choiceText}" reflects a common mistake: ${commonMistake}. The correct concept is ${keyword}.`;
  }

  return `"${choiceText}" confuses related concepts. Focus on ${keyword}: ${question.keywordSet.quickRecall}.`;
}

export const explanationEngine = createExplanationEngine();
