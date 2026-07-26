/**
 * Enterprise Learning Workflow Engine — Daily Mission Engine.
 */

import type {
  DailyMission,
  DailyMissionInput,
  IDailyMissionEngine,
  IWorkflowStore,
  MissionTaskUpdate,
  WorkflowContext,
  WorkflowServiceResult,
} from "@/types/learning-workflow";
import {
  DEFAULT_WORKFLOW_CONFIG,
  MissionStatus,
  MissionTaskType,
} from "@/types/learning-workflow";
import {
  createMissionTask,
  resolveDaysUntilExam,
  resolveTaskDifficulty,
  resolveTaskPriority,
  selectWeakTopics,
  shouldIncludeRestDay,
} from "./models/planner.model";
import { inMemoryWorkflowStore } from "./store/in-memory-workflow.store";
import {
  createServiceError,
  failure,
  generateWorkflowId,
  nowIso,
  success,
  toDateString,
  validateContext,
} from "./utils/workflow.utils";

export function createDailyMissionEngine(
  store: IWorkflowStore = inMemoryWorkflowStore
): IDailyMissionEngine {
  return {
    async generateMission(context, input = {}) {
      const validationError = validateContext(context);
      if (validationError) return failure(validationError);

      const date = input.date ?? toDateString();
      const maxTasks = input.maxTasks ?? DEFAULT_WORKFLOW_CONFIG.maxDailyTasks;
      const daysUntilExam = resolveDaysUntilExam(context);
      const weakTopics = selectWeakTopics(context, 3);
      const tasks = [];
      const availableMinutes = context.studyTimePerDayMinutes;

      for (const topic of weakTopics) {
        tasks.push(
          createMissionTask({
            type: MissionTaskType.PRACTICE,
            title: `Practice: ${topic.topicName}`,
            description: `Target weak area with accuracy ${topic.accuracy}%`,
            topicId: topic.topicId,
            domainId: topic.domainId,
            priority: resolveTaskPriority(true, daysUntilExam),
            durationMinutes: Math.min(30, Math.floor(availableMinutes / 4)),
            difficulty: resolveTaskDifficulty(topic.accuracy),
            rationale: `Weak area — accuracy ${topic.accuracy}%`,
          })
        );

        if (topic.masteryLevel < 60) {
          tasks.push(
            createMissionTask({
              type: MissionTaskType.REVIEW,
              title: `Review: ${topic.topicName}`,
              description: "Knowledge review for weak topic",
              topicId: topic.topicId,
              priority: resolveTaskPriority(true, daysUntilExam),
              durationMinutes: 15,
              rationale: "Reinforce weak concept before practice",
            })
          );
        }
      }

      if (context.mistakeBank.unresolvedCount > 0) {
        tasks.push(
          createMissionTask({
            type: MissionTaskType.KNOWLEDGE_REVIEW,
            title: "Mistake Bank Review",
            description: `Review ${context.mistakeBank.unresolvedCount} unresolved mistakes`,
            priority: resolveTaskPriority(true, daysUntilExam),
            durationMinutes: 20,
            rationale: "Spaced repetition for past errors",
          })
        );
      }

      if (context.bookmarks.totalBookmarks > 0) {
        tasks.push(
          createMissionTask({
            type: MissionTaskType.FLASHCARDS,
            title: "Bookmarked Flashcards",
            description: `Review ${context.bookmarks.totalBookmarks} bookmarked items`,
            durationMinutes: 15,
            rationale: "Revisit flagged content",
          })
        );
      }

      const resource = context.learningResources[0];
      if (resource) {
        tasks.push(
          createMissionTask({
            type: MissionTaskType.READ,
            title: resource.metadata.title,
            description: resource.metadata.description ?? "Study assigned resource",
            resourceId: resource.id,
            durationMinutes: 25,
            rationale: "Continue learning resource progression",
          })
        );
      }

      if (daysUntilExam <= 30 && daysUntilExam % DEFAULT_WORKFLOW_CONFIG.mockExamIntervalDays < 3) {
        tasks.push(
          createMissionTask({
            type: MissionTaskType.MOCK_EXAM,
            title: "Scheduled Mock Exam",
            description: "Full-length practice exam",
            priority: resolveTaskPriority(false, daysUntilExam),
            durationMinutes: 90,
            rationale: `${daysUntilExam} days until exam — assess readiness`,
          })
        );
      }

      if (
        input.includeRest !== false &&
        shouldIncludeRestDay(daysUntilExam, context.stressLevel ?? 0, new Date(date).getDay())
      ) {
        tasks.push(
          createMissionTask({
            type: MissionTaskType.REST,
            title: "Rest & Recovery",
            description: "Take a break to prevent burnout",
            durationMinutes: 0,
            priority: resolveTaskPriority(false, daysUntilExam),
            rationale: "Recovery day for sustained performance",
          })
        );
      }

      const trimmedTasks = tasks.slice(0, maxTasks);
      const mission = buildMission(context, date, trimmedTasks);
      await store.saveDailyMission(mission);
      return success(mission);
    },

    async updateTask(missionId, update) {
      return store.updateMissionTask(missionId, update);
    },

    async getMission(userId, date) {
      return store.getDailyMission(userId, date);
    },

    recalculateProgress(mission) {
      const completed = mission.tasks.filter(
        (t) => t.status === MissionStatus.COMPLETED
      );
      const completedXp = completed.reduce((sum, t) => sum + t.xpReward, 0);
      const totalXp = mission.tasks.reduce((sum, t) => sum + t.xpReward, 0);
      return {
        ...mission,
        completedXp,
        totalXpAvailable: totalXp,
        completionRate: mission.tasks.length
          ? Math.round((completed.length / mission.tasks.length) * 100)
          : 0,
      };
    },
  };
}

function buildMission(
  context: WorkflowContext,
  date: string,
  tasks: DailyMission["tasks"]
): DailyMission {
  const totalDuration = tasks.reduce((sum, t) => sum + t.durationMinutes, 0);
  const totalXp = tasks.reduce((sum, t) => sum + t.xpReward, 0);
  const focusTopics = [...new Set(tasks.map((t) => t.topicId).filter(Boolean))] as string[];

  return {
    id: generateWorkflowId(),
    userId: context.userId,
    certificationId: context.certificationId,
    date,
    tasks,
    totalDurationMinutes: totalDuration,
    totalXpAvailable: totalXp,
    completedXp: 0,
    completionRate: 0,
    focusTopics,
    summary: `Daily mission with ${tasks.length} tasks — ${totalDuration} minutes planned`,
    generatedAt: nowIso(),
    includesRest: tasks.some((t) => t.type === MissionTaskType.REST),
  };
}

export const dailyMissionEngine = createDailyMissionEngine();
