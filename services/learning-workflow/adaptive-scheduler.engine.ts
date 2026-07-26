/**
 * Enterprise Learning Workflow Engine — Adaptive Scheduler.
 */

import type {
  AdaptiveSchedulerInput,
  AdaptiveSchedulerOutput,
  IAdaptiveSchedulerEngine,
  WorkflowContext,
} from "@/types/learning-workflow";
import {
  AdaptationTrigger,
  MissionPriority,
  RecommendationType,
  StudyAlertType,
} from "@/types/learning-workflow";
import { resolveDaysUntilExam } from "./models/planner.model";
import { generateWorkflowId, nowIso } from "./utils/workflow.utils";

export function createAdaptiveSchedulerEngine(): IAdaptiveSchedulerEngine {
  return {
    async analyzeAndAdapt(context, input = {}) {
      const output = this.computeAdjustments(context, input.triggers);
      return { success: true, data: output };
    },

    computeAdjustments(context, triggers) {
      const activeTriggers = triggers ?? detectTriggers(context);
      const adjustments = [];
      const recommendations = [];
      const alerts = [];

      for (const trigger of activeTriggers) {
        switch (trigger) {
          case AdaptationTrigger.ACCURACY:
            if (context.questionHistory.accuracy < 70) {
              adjustments.push({
                id: generateWorkflowId(),
                trigger,
                description: "Low accuracy — increasing practice frequency",
                previousValue: `${context.questionHistory.accuracy}%`,
                newValue: "Increased practice blocks",
                appliedAt: nowIso(),
              });
              recommendations.push(buildRecommendation(
                RecommendationType.QUESTION,
                "Extra Practice Set",
                "Focus on accuracy improvement",
                MissionPriority.HIGH,
                30,
                85
              ));
            }
            break;

          case AdaptationTrigger.WEAK_TOPICS:
            for (const topic of context.weakAreas.slice(0, 3)) {
              recommendations.push(buildRecommendation(
                RecommendationType.TOPIC,
                topic.topicName,
                `Weak area — ${topic.accuracy}% accuracy`,
                MissionPriority.HIGH,
                25,
                90 - topic.accuracy
              ));
            }
            break;

          case AdaptationTrigger.EXAM_COUNTDOWN: {
            const days = resolveDaysUntilExam(context);
            if (days <= 14) {
              adjustments.push({
                id: generateWorkflowId(),
                trigger,
                description: "Exam approaching — intensifying study plan",
                newValue: `${days} days remaining`,
                appliedAt: nowIso(),
              });
              alerts.push({
                id: generateWorkflowId(),
                type: StudyAlertType.DEADLINE,
                title: "Exam Countdown",
                message: `${days} days until exam — stay focused`,
                priority: MissionPriority.CRITICAL,
                actionable: true,
                actionLabel: "View Plan",
                createdAt: nowIso(),
                dismissed: false,
              });
            }
            break;
          }

          case AdaptationTrigger.STRESS_LEVEL:
            if ((context.stressLevel ?? 0) >= 70) {
              adjustments.push({
                id: generateWorkflowId(),
                trigger,
                description: "High stress detected — scheduling rest",
                appliedAt: nowIso(),
              });
              alerts.push({
                id: generateWorkflowId(),
                type: StudyAlertType.BURNOUT_WARNING,
                title: "Stress Level High",
                message: "Consider taking a rest day",
                priority: MissionPriority.HIGH,
                actionable: true,
                actionLabel: "Schedule Rest",
                createdAt: nowIso(),
                dismissed: false,
              });
            }
            break;

          case AdaptationTrigger.CONSISTENCY:
            if (context.questionHistory.totalAttempts === 0) {
              alerts.push({
                id: generateWorkflowId(),
                type: StudyAlertType.STREAK_RISK,
                title: "Study Streak at Risk",
                message: "No recent activity — start today's mission",
                priority: MissionPriority.MEDIUM,
                actionable: true,
                actionLabel: "Start Mission",
                createdAt: nowIso(),
                dismissed: false,
              });
            }
            break;

          case AdaptationTrigger.MISSED_GOALS:
            if (context.currentReadiness < context.targetScore * 0.7) {
              adjustments.push({
                id: generateWorkflowId(),
                trigger,
                description: "Readiness below target — expanding study time",
                previousValue: `${context.currentReadiness}%`,
                newValue: `${context.targetScore}% target`,
                appliedAt: nowIso(),
              });
            }
            break;
        }
      }

      return {
        adjustments,
        recommendations: {
          recommendations,
          triggersApplied: activeTriggers,
          adjustedAt: nowIso(),
          summary: `${adjustments.length} adjustments, ${recommendations.length} recommendations`,
        },
        alerts,
        replanRequired: adjustments.length > 0,
      };
    },
  };
}

function detectTriggers(context: WorkflowContext) {
  const triggers: AdaptationTrigger[] = [];
  if (context.questionHistory.accuracy < 75) triggers.push(AdaptationTrigger.ACCURACY);
  if (context.weakAreas.length > 0) triggers.push(AdaptationTrigger.WEAK_TOPICS);
  if (resolveDaysUntilExam(context) <= 30) triggers.push(AdaptationTrigger.EXAM_COUNTDOWN);
  if ((context.stressLevel ?? 0) >= 60) triggers.push(AdaptationTrigger.STRESS_LEVEL);
  if (context.currentReadiness < context.targetScore) triggers.push(AdaptationTrigger.MISSED_GOALS);
  triggers.push(AdaptationTrigger.CONSISTENCY);
  return triggers;
}

function buildRecommendation(
  type: RecommendationType,
  title: string,
  rationale: string,
  priority: MissionPriority,
  minutes: number,
  score: number
) {
  return {
    id: generateWorkflowId(),
    type,
    title,
    description: rationale,
    priority,
    estimatedMinutes: minutes,
    rationale,
    score,
  };
}

export const adaptiveSchedulerEngine = createAdaptiveSchedulerEngine();
