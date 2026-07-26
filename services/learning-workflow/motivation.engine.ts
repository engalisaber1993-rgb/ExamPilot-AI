/**
 * Enterprise Learning Workflow Engine — Motivation Engine.
 */

import type {
  IMotivationEngine,
  MotivationMessage,
  MotivationType,
  WorkflowAnalytics,
  WorkflowContext,
} from "@/types/learning-workflow";
import { MotivationType as MotivationTypeEnum } from "@/types/learning-workflow";
import { resolveDaysUntilExam } from "./models/planner.model";
import { generateWorkflowId, nowIso, success } from "./utils/workflow.utils";

export function createMotivationEngine(): IMotivationEngine {
  return {
    async generateMessage(context, analytics) {
      const daysUntilExam = resolveDaysUntilExam(context);
      const dailyStreak = analytics?.streaks.find((s) => s.type === "daily");

      if (dailyStreak && dailyStreak.current >= 7) {
        return success(this.generateStreakMessage(dailyStreak.current));
      }

      if (context.currentReadiness >= context.targetScore) {
        return success(this.generateMilestoneMessage("Target readiness achieved"));
      }

      if (daysUntilExam <= 7) {
        return success({
          id: generateWorkflowId(),
          type: MotivationTypeEnum.CHALLENGE,
          title: "Final Push",
          message: `${daysUntilExam} days left — you've got this!`,
          xpBonus: 10,
          generatedAt: nowIso(),
        });
      }

      if (context.weakAreas.length > 0) {
        const topic = context.weakAreas[0];
        return success({
          id: generateWorkflowId(),
          type: MotivationTypeEnum.ENCOURAGEMENT,
          title: "Growth Opportunity",
          message: `Every question on ${topic.topicName} makes you stronger`,
          generatedAt: nowIso(),
        });
      }

      return success({
        id: generateWorkflowId(),
        type: MotivationTypeEnum.ENCOURAGEMENT,
        title: "Keep Going",
        message: "Consistent effort compounds into exam success",
        generatedAt: nowIso(),
      });
    },

    generateStreakMessage(streakDays) {
      return {
        id: generateWorkflowId(),
        type: MotivationTypeEnum.STREAK as MotivationType,
        title: `${streakDays}-Day Streak!`,
        message: `Amazing consistency — ${streakDays} days in a row`,
        xpBonus: streakDays * 2,
        generatedAt: nowIso(),
      };
    },

    generateMilestoneMessage(milestone) {
      return {
        id: generateWorkflowId(),
        type: MotivationTypeEnum.MILESTONE as MotivationType,
        title: "Milestone Reached",
        message: milestone,
        xpBonus: 25,
        generatedAt: nowIso(),
      };
    },
  };
}

export const motivationEngine = createMotivationEngine();
