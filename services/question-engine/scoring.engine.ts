/**
 * Enterprise Question Engine — Scoring engine.
 */

import type {
  AnswerEvaluation,
  EnterpriseQuestion,
  IScoringEngine,
  ScoreBreakdown,
  ScoringConfig,
} from "@/types/question-engine";
import { ScoringStrategy } from "@/types/question-engine";
import { questionService } from "./question.service";
import { normalizeAnswer } from "./utils/question.utils";

export function createScoringEngine(): IScoringEngine {
  return {
    evaluateAnswer(question, answer, config) {
      const base = questionService.validateAnswer(question, answer);
      if (!base.success) {
        return {
          questionId: question.id,
          isCorrect: false,
          pointsEarned: 0,
          maxPoints: question.points,
        };
      }

      const strategy = config?.strategy ?? ScoringStrategy.STANDARD;
      let pointsEarned = base.data.pointsEarned;
      let partialCredit = base.data.partialCredit;

      if (strategy === ScoringStrategy.NEGATIVE_MARKING && !base.data.isCorrect) {
        const ratio = config?.negativeMarkingRatio ?? 0.25;
        pointsEarned = -Math.round(question.points * ratio);
      }

      if (strategy === ScoringStrategy.PARTIAL_CREDIT && Array.isArray(question.correctAnswer)) {
        const result = computePartialCredit(question, answer);
        pointsEarned = result.pointsEarned;
        partialCredit = result.partialCredit;
      }

      return {
        ...base.data,
        pointsEarned,
        partialCredit,
        maxPoints: question.points,
      };
    },

    calculateSessionScore(evaluations, config) {
      const totalScore = evaluations.reduce((sum, e) => sum + e.pointsEarned, 0);
      const maxScore = evaluations.reduce((sum, e) => sum + e.maxPoints, 0);
      const correctCount = evaluations.filter((e) => e.isCorrect).length;
      const percentCorrect = maxScore > 0 ? (correctCount / evaluations.length) * 100 : 0;

      return {
        totalScore,
        maxScore,
        percentCorrect,
        passed: isPassing({ totalScore, maxScore, percentCorrect, passed: false, byTopic: {}, byDomain: {}, byDifficulty: {} }, config.passingScorePercent ?? 70),
        byTopic: {},
        byDomain: {},
        byDifficulty: {},
      };
    },

    isPassing,
  };
}

function computePartialCredit(
  question: EnterpriseQuestion,
  answer: string | string[] | Record<string, string>
) {
  const correct = Array.isArray(question.correctAnswer)
    ? question.correctAnswer.map((a) => normalizeAnswer(a))
    : [normalizeAnswer(question.correctAnswer)];

  const submitted = Array.isArray(answer)
    ? answer.map((a) => normalizeAnswer(a))
    : [normalizeAnswer(answer)];

  const matches = submitted.filter((s) => correct.includes(s)).length;
  const partialCredit = correct.length > 0 ? matches / correct.length : 0;

  return {
    pointsEarned: Math.round(question.points * partialCredit),
    partialCredit,
  };
}

function isPassing(score: ScoreBreakdown, passingPercent: number): boolean {
  return score.percentCorrect >= passingPercent;
}

export const scoringEngine = createScoringEngine();
