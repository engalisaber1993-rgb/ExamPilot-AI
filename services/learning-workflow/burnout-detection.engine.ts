/**
 * Enterprise Learning Workflow Engine — Burnout Detection Engine.
 */

import type {
  BurnoutAssessment,
  IBurnoutDetectionEngine,
  WorkflowContext,
} from "@/types/learning-workflow";
import { BurnoutRiskLevel, DEFAULT_WORKFLOW_CONFIG } from "@/types/learning-workflow";
import { resolveDaysUntilExam } from "./models/planner.model";
import { clamp, nowIso, success } from "./utils/workflow.utils";

export function createBurnoutDetectionEngine(): IBurnoutDetectionEngine {
  return {
    async assess(context) {
      const score = this.computeStressScore(context);
      const riskLevel = mapRiskLevel(score);
      const signals = detectSignals(context, score);

      const assessment: BurnoutAssessment = {
        riskLevel,
        score,
        signals,
        recommendedRestDays: riskLevel === BurnoutRiskLevel.CRITICAL ? 2 : riskLevel === BurnoutRiskLevel.HIGH ? 1 : 0,
        suggestedActions: buildSuggestedActions(riskLevel, context),
        assessedAt: nowIso(),
      };

      return success(assessment);
    },

    shouldRecommendRest(context) {
      return this.computeStressScore(context) >= DEFAULT_WORKFLOW_CONFIG.burnoutThreshold;
    },

    computeStressScore(context) {
      let score = 0;

      const dailyMinutes = context.studyTimePerDayMinutes;
      if (dailyMinutes > 180) score += 25;
      else if (dailyMinutes > 120) score += 15;

      score += (context.stressLevel ?? 0) * 0.4;

      const daysUntilExam = resolveDaysUntilExam(context);
      if (daysUntilExam <= 7) score += 20;
      else if (daysUntilExam <= 14) score += 10;

      if (context.weakAreas.length > 5) score += 15;

      const recentExams = context.mockExamResults.filter((e) => {
        const days = (Date.now() - new Date(e.completedAt).getTime()) / (1000 * 60 * 60 * 24);
        return days <= 7;
      });
      if (recentExams.length >= 2) score += 10;

      return clamp(Math.round(score), 0, 100);
    },
  };
}

function mapRiskLevel(score: number): BurnoutRiskLevel {
  if (score >= 85) return BurnoutRiskLevel.CRITICAL;
  if (score >= 70) return BurnoutRiskLevel.HIGH;
  if (score >= 45) return BurnoutRiskLevel.MODERATE;
  return BurnoutRiskLevel.LOW;
}

function detectSignals(context: WorkflowContext, score: number) {
  const signals = [];

  if (context.studyTimePerDayMinutes > 120) {
    signals.push({
      type: "high_study_load",
      severity: 70,
      description: `${context.studyTimePerDayMinutes} minutes daily exceeds recommended load`,
    });
  }

  if ((context.stressLevel ?? 0) > 60) {
    signals.push({
      type: "elevated_stress",
      severity: context.stressLevel ?? 60,
      description: "Self-reported or inferred stress level is elevated",
    });
  }

  if (context.weakAreas.length > 4) {
    signals.push({
      type: "topic_overload",
      severity: 50,
      description: `${context.weakAreas.length} weak areas creating pressure`,
    });
  }

  if (score >= DEFAULT_WORKFLOW_CONFIG.burnoutThreshold) {
    signals.push({
      type: "composite_risk",
      severity: score,
      description: "Combined factors indicate burnout risk",
    });
  }

  return signals;
}

function buildSuggestedActions(
  riskLevel: BurnoutRiskLevel,
  context: WorkflowContext
): string[] {
  const actions: string[] = [];

  if (riskLevel === BurnoutRiskLevel.LOW) {
    actions.push("Maintain current study rhythm");
    return actions;
  }

  if (riskLevel === BurnoutRiskLevel.MODERATE) {
    actions.push("Consider shorter study sessions");
    actions.push("Include one rest day this week");
  }

  if (riskLevel === BurnoutRiskLevel.HIGH) {
    actions.push("Schedule a rest day immediately");
    actions.push("Reduce daily study time by 20%");
    actions.push("Focus on review rather than new material");
  }

  if (riskLevel === BurnoutRiskLevel.CRITICAL) {
    actions.push("Take 1–2 rest days before resuming");
    actions.push("Reduce study load significantly");
    actions.push("Consider an AI tutor session for guided review");
  }

  if (context.weakAreas.length > 3) {
    actions.push("Prioritize top 3 weak areas instead of all");
  }

  return actions;
}

export const burnoutDetectionEngine = createBurnoutDetectionEngine();
