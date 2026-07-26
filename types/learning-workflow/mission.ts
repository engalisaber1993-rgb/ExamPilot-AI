/**
 * Enterprise Learning Workflow Engine — daily mission domain types.
 */

import type {
  MissionDifficulty,
  MissionPriority,
  MissionStatus,
  MissionTaskType,
} from "./enums";

/** Single task within a daily mission. */
export type MissionTask = {
  id: string;
  type: MissionTaskType;
  title: string;
  description: string;
  topicId?: string;
  domainId?: string;
  resourceId?: string;
  priority: MissionPriority;
  durationMinutes: number;
  estimatedCompletionMinutes: number;
  xpReward: number;
  difficulty: MissionDifficulty;
  status: MissionStatus;
  /** Task IDs that must be completed before this task unlocks. */
  dependencies: string[];
  scheduledAt?: string;
  completedAt?: string;
  rationale: string;
};

/** Complete daily mission for a student. */
export type DailyMission = {
  id: string;
  userId: string;
  certificationId: string;
  date: string;
  tasks: MissionTask[];
  totalDurationMinutes: number;
  totalXpAvailable: number;
  completedXp: number;
  completionRate: number;
  focusTopics: string[];
  summary: string;
  generatedAt: string;
  /** Whether a rest task is included today. */
  includesRest: boolean;
};

/** Input for generating a daily mission. */
export type DailyMissionInput = {
  date?: string;
  maxTasks?: number;
  includeRest?: boolean;
  prioritizeWeakAreas?: boolean;
};

/** Mission completion update. */
export type MissionTaskUpdate = {
  taskId: string;
  status: MissionStatus;
  actualDurationMinutes?: number;
  completedAt?: string;
};
