/**
 * Enterprise Learning Workflow Engine — module constants.
 */

import {
  AdaptationTrigger,
  BurnoutRiskLevel,
  DEFAULT_WORKFLOW_CONFIG,
  MissionDifficulty,
  MissionPriority,
  MissionStatus,
  MissionTaskType,
  MotivationType,
  PlanGranularity,
  RecommendationType,
  ScheduleType,
  StreakType,
  StudyAlertType,
} from "@/types/learning-workflow";

export const LEARNING_WORKFLOW_MODULE = "learning-workflow";

export { DEFAULT_WORKFLOW_CONFIG };

export const MISSION_TASK_TYPE_LABELS: Record<MissionTaskType, string> = {
  [MissionTaskType.READ]: "Read",
  [MissionTaskType.WATCH]: "Watch",
  [MissionTaskType.PRACTICE]: "Practice",
  [MissionTaskType.REVIEW]: "Review",
  [MissionTaskType.FLASHCARDS]: "Flashcards",
  [MissionTaskType.MOCK_EXAM]: "Mock Exam",
  [MissionTaskType.REST]: "Rest",
  [MissionTaskType.AI_TUTOR]: "AI Tutor Session",
  [MissionTaskType.KNOWLEDGE_REVIEW]: "Knowledge Review",
};

export const MISSION_PRIORITY_LABELS: Record<MissionPriority, string> = {
  [MissionPriority.CRITICAL]: "Critical",
  [MissionPriority.HIGH]: "High",
  [MissionPriority.MEDIUM]: "Medium",
  [MissionPriority.LOW]: "Low",
};

export const MISSION_STATUS_LABELS: Record<MissionStatus, string> = {
  [MissionStatus.PENDING]: "Pending",
  [MissionStatus.IN_PROGRESS]: "In Progress",
  [MissionStatus.COMPLETED]: "Completed",
  [MissionStatus.SKIPPED]: "Skipped",
  [MissionStatus.DEFERRED]: "Deferred",
};

export const SCHEDULE_TYPE_LABELS: Record<ScheduleType, string> = {
  [ScheduleType.REVIEW]: "Review",
  [ScheduleType.FLASHCARD]: "Flashcard",
  [ScheduleType.QUESTION]: "Question",
  [ScheduleType.MOCK_EXAM]: "Mock Exam",
};

export const STUDY_ALERT_TYPE_LABELS: Record<StudyAlertType, string> = {
  [StudyAlertType.STUDY_REMINDER]: "Study Reminder",
  [StudyAlertType.DEADLINE]: "Deadline",
  [StudyAlertType.BURNOUT_WARNING]: "Burnout Warning",
  [StudyAlertType.STREAK_RISK]: "Streak Risk",
  [StudyAlertType.GOAL_MISSED]: "Goal Missed",
  [StudyAlertType.MOCK_EXAM_DUE]: "Mock Exam Due",
  [StudyAlertType.REVIEW_DUE]: "Review Due",
  [StudyAlertType.ADAPTIVE_ADJUSTMENT]: "Adaptive Adjustment",
};

export {
  MissionTaskType,
  MissionPriority,
  MissionStatus,
  MissionDifficulty,
  ScheduleType,
  StudyAlertType,
  AdaptationTrigger,
  RecommendationType,
  StreakType,
  BurnoutRiskLevel,
  MotivationType,
  PlanGranularity,
};
