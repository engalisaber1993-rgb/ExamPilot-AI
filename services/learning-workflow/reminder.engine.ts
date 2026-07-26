/**
 * Enterprise Learning Workflow Engine — Reminder Engine.
 */

import type {
  DailyMission,
  IReminderEngine,
  IWorkflowStore,
  StudyAlert,
  StudyReminder,
  WorkflowContext,
} from "@/types/learning-workflow";
import {
  MissionPriority,
  ReminderChannel,
  StudyAlertType,
} from "@/types/learning-workflow";
import { resolveDaysUntilExam } from "./models/planner.model";
import { inMemoryWorkflowStore } from "./store/in-memory-workflow.store";
import { generateWorkflowId, nowIso, success } from "./utils/workflow.utils";

export function createReminderEngine(
  store: IWorkflowStore = inMemoryWorkflowStore
): IReminderEngine {
  const dismissedAlerts = new Set<string>();

  return {
    async generateReminders(context, mission) {
      const reminders: StudyReminder[] = [];
      const date = mission.date;

      if (mission.tasks.length > 0) {
        reminders.push({
          id: generateWorkflowId(),
          userId: context.userId,
          title: "Daily Mission Ready",
          message: `${mission.tasks.length} tasks waiting — ${mission.totalDurationMinutes} minutes`,
          scheduledAt: `${date}T08:00:00.000Z`,
          channel: ReminderChannel.IN_APP,
          referenceType: "daily_mission",
          referenceId: mission.id,
          sent: false,
          dismissed: false,
        });
      }

      const pendingTasks = mission.tasks.filter((t) => t.status === "pending");
      if (pendingTasks.length > 0) {
        reminders.push({
          id: generateWorkflowId(),
          userId: context.userId,
          title: "Afternoon Check-in",
          message: `${pendingTasks.length} tasks still pending today`,
          scheduledAt: `${date}T14:00:00.000Z`,
          channel: ReminderChannel.IN_APP,
          referenceType: "daily_mission",
          referenceId: mission.id,
          sent: false,
          dismissed: false,
        });
      }

      for (const reminder of reminders) {
        await store.saveReminder(reminder);
      }

      return success(reminders);
    },

    async generateAlerts(context) {
      const alerts: StudyAlert[] = [];
      const daysUntilExam = resolveDaysUntilExam(context);

      if (daysUntilExam <= 7) {
        alerts.push({
          id: generateWorkflowId(),
          type: StudyAlertType.DEADLINE,
          title: "Final Week",
          message: `${daysUntilExam} days until your exam`,
          priority: MissionPriority.CRITICAL,
          actionable: true,
          actionLabel: "Review Plan",
          createdAt: nowIso(),
          dismissed: false,
        });
      }

      if (context.mistakeBank.unresolvedCount > 10) {
        alerts.push({
          id: generateWorkflowId(),
          type: StudyAlertType.REVIEW_DUE,
          title: "Mistakes Pending",
          message: `${context.mistakeBank.unresolvedCount} mistakes need review`,
          priority: MissionPriority.HIGH,
          actionable: true,
          actionLabel: "Review Mistakes",
          createdAt: nowIso(),
          dismissed: false,
        });
      }

      if (context.currentReadiness < context.targetScore * 0.8) {
        alerts.push({
          id: generateWorkflowId(),
          type: StudyAlertType.GOAL_MISSED,
          title: "Readiness Gap",
          message: `Current readiness ${context.currentReadiness}% vs target ${context.targetScore}%`,
          priority: MissionPriority.HIGH,
          actionable: true,
          actionLabel: "View Forecast",
          createdAt: nowIso(),
          dismissed: false,
        });
      }

      return success(alerts.filter((a) => !dismissedAlerts.has(a.id)));
    },

    async dismissAlert(alertId) {
      dismissedAlerts.add(alertId);
      return success(undefined);
    },
  };
}

export const reminderEngine = createReminderEngine();
