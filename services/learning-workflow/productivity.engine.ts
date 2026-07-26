/**
 * Enterprise Learning Workflow Engine — Productivity Engine.
 */

import type {
  IProductivityEngine,
  ProductivityMetrics,
  WorkflowContext,
} from "@/types/learning-workflow";
import { average, success } from "./utils/workflow.utils";

export function createProductivityEngine(): IProductivityEngine {
  return {
    async computeMetrics(context, periodDays = 30) {
      const now = new Date();
      const periodStart = new Date(now);
      periodStart.setDate(periodStart.getDate() - periodDays);

      const completedResources = context.completedResources.filter(
        (r) => new Date(r.completedAt) >= periodStart
      );

      const totalMinutes = completedResources.reduce(
        (sum, r) => sum + r.timeSpentMinutes,
        0
      );
      const sessionCount = completedResources.length || 1;
      const avgSession = totalMinutes / sessionCount;

      const completionRate = context.questionHistory.totalAttempts > 0
        ? Math.round(
            (context.questionHistory.correctCount / context.questionHistory.totalAttempts) * 100
          )
        : 0;

      const metrics: ProductivityMetrics = {
        focusScore: computeFocusScore(context),
        completionRate,
        averageSessionMinutes: Math.round(avgSession),
        peakStudyHour: inferPeakHour(context),
        distractionEstimate: estimateDistraction(context),
        periodStart: periodStart.toISOString(),
        periodEnd: now.toISOString(),
      };

      return success(metrics);
    },

    suggestOptimalStudyWindow(context) {
      const dailyMinutes = context.studyTimePerDayMinutes;
      const peakHour = inferPeakHour(context);

      return {
        startHour: peakHour,
        endHour: peakHour + Math.ceil(dailyMinutes / 60),
        rationale: `Based on ${dailyMinutes} daily minutes and study patterns`,
      };
    },
  };
}

function computeFocusScore(context: WorkflowContext): number {
  const accuracy = context.questionHistory.accuracy;
  const consistencyFactor = context.completedResources.length > 0 ? 80 : 40;
  return Math.round(average([accuracy, consistencyFactor]));
}

function inferPeakHour(context: WorkflowContext): number {
  const style = context.studentProfile.learningStyle;
  if (style === "visual") return 9;
  if (style === "auditory") return 10;
  if (style === "kinesthetic") return 16;
  return 8;
}

function estimateDistraction(context: WorkflowContext): number {
  const avgTime = context.questionHistory.averageTimeSeconds;
  if (avgTime > 120) return 60;
  if (avgTime > 90) return 40;
  return 20;
}

export const productivityEngine = createProductivityEngine();
