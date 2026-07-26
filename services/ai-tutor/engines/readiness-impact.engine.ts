/**
 * Enterprise AI Tutor Platform — Readiness impact engine.
 */

import type {
  IReadinessImpactEngine,
  ReadinessImpact,
  TutorContext,
} from "@/types/ai-tutor";
import { ReadinessImpactLevel } from "@/types/ai-tutor";
import type { EnterpriseQuestion } from "@/types/question-engine";
import { clamp } from "../utils/tutor.utils";

export function createReadinessImpactEngine(): IReadinessImpactEngine {
  return {
    calculate(context, question, isCorrect) {
      const topicId = question.context.topic;
      const isWeakTopic = context.weakTopicIds.includes(topicId ?? "");
      const difficultyWeight = getDifficultyWeight(question.difficulty);

      let scoreDelta: number;
      if (isCorrect === undefined) {
        scoreDelta = isWeakTopic ? 2 : 0.5;
      } else if (isCorrect) {
        scoreDelta = isWeakTopic ? 3 * difficultyWeight : 1 * difficultyWeight;
      } else {
        scoreDelta = isWeakTopic ? -2 * difficultyWeight : -1 * difficultyWeight;
      }

      scoreDelta = clamp(scoreDelta, -10, 10);

      const domainContribution = Math.round(scoreDelta * 0.4 * 10) / 10;
      const topicContribution = Math.round(scoreDelta * 0.6 * 10) / 10;

      return {
        level: classifyImpact(Math.abs(scoreDelta), isWeakTopic),
        scoreDelta,
        domainContribution,
        topicContribution,
        rationale: buildRationale(scoreDelta, isWeakTopic, question.difficulty),
      };
    },
  };
}

function getDifficultyWeight(difficulty: string): number {
  if (difficulty.includes("hard") || difficulty.includes("expert")) return 1.5;
  if (difficulty.includes("easy")) return 0.7;
  return 1;
}

function classifyImpact(magnitude: number, isWeakTopic: boolean): ReadinessImpactLevel {
  if (magnitude >= 8) return ReadinessImpactLevel.CRITICAL;
  if (magnitude >= 5) return ReadinessImpactLevel.HIGH;
  if (magnitude >= 3) return ReadinessImpactLevel.MODERATE;
  if (magnitude >= 1) return ReadinessImpactLevel.LOW;
  return isWeakTopic ? ReadinessImpactLevel.LOW : ReadinessImpactLevel.NEGLIGIBLE;
}

function buildRationale(
  scoreDelta: number,
  isWeakTopic: boolean,
  difficulty: string
): string {
  const direction = scoreDelta >= 0 ? "positive" : "negative";
  const area = isWeakTopic ? "weak area" : "standard topic";
  return `${direction.charAt(0).toUpperCase() + direction.slice(1)} readiness impact on ${area} at ${difficulty} difficulty (${scoreDelta > 0 ? "+" : ""}${scoreDelta.toFixed(1)} points).`;
}

export const readinessImpactEngine = createReadinessImpactEngine();
