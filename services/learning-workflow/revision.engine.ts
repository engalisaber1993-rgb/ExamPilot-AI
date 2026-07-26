/**
 * Enterprise Learning Workflow Engine — Revision Engine.
 */

import type {
  IRevisionEngine,
  RevisionSession,
  ScheduleType,
  WorkflowContext,
} from "@/types/learning-workflow";
import { MissionPriority, ScheduleType as ScheduleTypeEnum } from "@/types/learning-workflow";
import { generateWorkflowId, nowIso } from "./utils/workflow.utils";

export function createRevisionEngine(): IRevisionEngine {
  return {
    async generateRevisionSessions(context, maxSessions = 5) {
      const topicIds = this.prioritizeRevisionTopics(context);
      const sessions: RevisionSession[] = [];

      for (const topicId of topicIds.slice(0, maxSessions)) {
        const topic =
          context.weakAreas.find((t) => t.topicId === topicId) ??
          context.strongAreas.find((t) => t.topicId === topicId);

        if (!topic) continue;

        const items = buildRevisionItems(context, topicId);

        sessions.push({
          id: generateWorkflowId(),
          topicId,
          topicName: topic.topicName,
          items,
          estimatedMinutes: items.length * 5,
          priority: topic.accuracy < 70 ? MissionPriority.HIGH : MissionPriority.MEDIUM,
          scheduledAt: nowIso(),
        });
      }

      return { success: true, data: sessions };
    },

    prioritizeRevisionTopics(context) {
      const scores = new Map<string, number>();

      for (const topic of context.weakAreas) {
        scores.set(topic.topicId, (100 - topic.accuracy) * 2);
      }

      for (const topicId of context.mistakeBank.topicIds) {
        scores.set(topicId, (scores.get(topicId) ?? 0) + 30);
      }

      for (const topicId of context.bookmarks.topicIds) {
        scores.set(topicId, (scores.get(topicId) ?? 0) + 10);
      }

      return [...scores.entries()]
        .sort(([, a], [, b]) => b - a)
        .map(([topicId]) => topicId);
    },
  };
}

function buildRevisionItems(context: WorkflowContext, topicId: string) {
  const items = [];

  if (context.mistakeBank.topicIds.includes(topicId)) {
    items.push({
      id: generateWorkflowId(),
      type: ScheduleTypeEnum.REVIEW as ScheduleType,
      referenceId: topicId,
      title: "Mistake Review",
      reason: "Unresolved mistakes in this topic",
    });
  }

  if (context.bookmarks.topicIds.includes(topicId)) {
    items.push({
      id: generateWorkflowId(),
      type: ScheduleTypeEnum.FLASHCARD as ScheduleType,
      referenceId: topicId,
      title: "Bookmarked Items",
      reason: "Previously flagged for review",
    });
  }

  items.push({
    id: generateWorkflowId(),
    type: ScheduleTypeEnum.QUESTION as ScheduleType,
    referenceId: topicId,
    title: "Practice Questions",
    reason: "Active recall for retention",
  });

  return items;
}

export const revisionEngine = createRevisionEngine();
