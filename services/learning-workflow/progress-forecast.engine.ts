/**
 * Enterprise Learning Workflow Engine — Progress Forecast Engine.
 */

import type {
  IProgressForecastEngine,
  ReadinessForecast,
  ReadinessForecastPoint,
  WorkflowContext,
} from "@/types/learning-workflow";
import { DEFAULT_WORKFLOW_CONFIG } from "@/types/learning-workflow";
import { resolveDaysUntilExam } from "./models/planner.model";
import { addDays, clamp, nowIso, success } from "./utils/workflow.utils";

export function createProgressForecastEngine(): IProgressForecastEngine {
  return {
    async forecastReadiness(context) {
      const daysUntilExam = resolveDaysUntilExam(context);
      const horizon = Math.min(
        DEFAULT_WORKFLOW_CONFIG.forecastHorizonDays,
        daysUntilExam
      );
      const forecast = generateForecastPoints(context, horizon);
      const finalPoint = forecast[forecast.length - 1];
      const onTrack = (finalPoint?.predictedReadiness ?? 0) >= context.targetScore;

      const result: ReadinessForecast = {
        currentReadiness: context.currentReadiness,
        targetReadiness: context.targetScore,
        targetScore: context.targetScore,
        examDate: context.examDate,
        daysUntilExam,
        forecast,
        onTrack,
        gapAnalysis: onTrack
          ? "On track to meet target readiness"
          : `Gap of ${context.targetScore - context.currentReadiness}% — increase study intensity`,
        generatedAt: nowIso(),
      };

      return success(result);
    },

    async projectScore(context, targetDate) {
      const date = targetDate ? new Date(targetDate) : new Date(context.examDate);
      const daysRemaining = Math.max(
        0,
        Math.ceil((date.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
      );

      const dailyGain = computeDailyGain(context);
      const projected = clamp(
        context.currentReadiness + dailyGain * daysRemaining,
        0,
        100
      );

      return success(Math.round(projected));
    },
  };
}

function generateForecastPoints(
  context: WorkflowContext,
  horizonDays: number
): ReadinessForecastPoint[] {
  const points: ReadinessForecastPoint[] = [];
  const dailyGain = computeDailyGain(context);
  const now = new Date();

  for (let day = 0; day <= horizonDays; day++) {
    const date = addDays(now, day);
    const predicted = clamp(context.currentReadiness + dailyGain * day, 0, 100);
    const confidence = Math.max(30, 90 - day * 2);

    points.push({
      date: date.toISOString().slice(0, 10),
      predictedReadiness: Math.round(predicted),
      confidence,
      factors: buildFactors(context, day),
    });
  }

  return points;
}

function computeDailyGain(context: WorkflowContext): number {
  const studyMinutes = context.studyTimePerDayMinutes;
  const weakAreaCount = context.weakAreas.length;
  const baseGain = studyMinutes / 60;
  const weakPenalty = weakAreaCount * 0.1;
  return Math.max(0.2, baseGain - weakPenalty);
}

function buildFactors(context: WorkflowContext, day: number): string[] {
  const factors = [`Daily study: ${context.studyTimePerDayMinutes} min`];
  if (context.weakAreas.length > 0) factors.push(`${context.weakAreas.length} weak areas`);
  if (day > 14) factors.push("Long-term projection — confidence decreasing");
  return factors;
}

export const progressForecastEngine = createProgressForecastEngine();
