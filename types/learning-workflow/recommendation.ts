/**
 * Enterprise Learning Workflow Engine — recommendation and adaptation types.
 */

import type {
  AdaptationTrigger,
  BurnoutRiskLevel,
  MotivationType,
  RecommendationType,
  StudyAlertType,
} from "./enums";
import type { MissionPriority } from "./enums";

/** Smart recommendation item. */
export type WorkflowRecommendation = {
  id: string;
  type: RecommendationType;
  title: string;
  description: string;
  referenceId?: string;
  topicId?: string;
  priority: MissionPriority;
  estimatedMinutes: number;
  rationale: string;
  score: number;
};

/** Adaptive recommendation bundle. */
export type AdaptiveRecommendations = {
  recommendations: WorkflowRecommendation[];
  triggersApplied: AdaptationTrigger[];
  adjustedAt: string;
  summary: string;
};

/** Adaptive adjustment record. */
export type AdaptiveAdjustment = {
  id: string;
  trigger: AdaptationTrigger;
  description: string;
  previousValue?: string;
  newValue?: string;
  appliedAt: string;
};

/** Study alert. */
export type StudyAlert = {
  id: string;
  type: StudyAlertType;
  title: string;
  message: string;
  priority: MissionPriority;
  actionable: boolean;
  actionLabel?: string;
  actionReference?: string;
  createdAt: string;
  expiresAt?: string;
  dismissed: boolean;
};

/** Readiness forecast output. */
export type ReadinessForecast = {
  currentReadiness: number;
  targetReadiness: number;
  targetScore: number;
  examDate: string;
  daysUntilExam: number;
  forecast: ReadinessForecastPoint[];
  onTrack: boolean;
  gapAnalysis: string;
  generatedAt: string;
};

/** Readiness forecast point (re-exported for convenience). */
export type ReadinessForecastPoint = {
  date: string;
  predictedReadiness: number;
  confidence: number;
  factors: string[];
};

/** Burnout assessment. */
export type BurnoutAssessment = {
  riskLevel: BurnoutRiskLevel;
  score: number;
  signals: BurnoutSignal[];
  recommendedRestDays: number;
  suggestedActions: string[];
  assessedAt: string;
};

/** Individual burnout signal. */
export type BurnoutSignal = {
  type: string;
  severity: number;
  description: string;
};

/** Motivation message. */
export type MotivationMessage = {
  id: string;
  type: MotivationType;
  title: string;
  message: string;
  xpBonus?: number;
  generatedAt: string;
};

/** Reminder entry. */
export type StudyReminder = {
  id: string;
  userId: string;
  title: string;
  message: string;
  scheduledAt: string;
  channel: import("./enums").ReminderChannel;
  referenceType?: string;
  referenceId?: string;
  sent: boolean;
  dismissed: boolean;
};

/** Goal definition. */
export type StudyGoal = {
  id: string;
  userId: string;
  certificationId: string;
  title: string;
  description: string;
  targetValue: number;
  currentValue: number;
  unit: string;
  deadline?: string;
  createdAt: string;
  updatedAt: string;
};

/** Productivity metrics. */
export type ProductivityMetrics = {
  focusScore: number;
  completionRate: number;
  averageSessionMinutes: number;
  peakStudyHour: number;
  distractionEstimate: number;
  periodStart: string;
  periodEnd: string;
};

/** Adaptive scheduler input. */
export type AdaptiveSchedulerInput = {
  triggers?: AdaptationTrigger[];
  forceReplan?: boolean;
};

/** Adaptive scheduler output. */
export type AdaptiveSchedulerOutput = {
  adjustments: AdaptiveAdjustment[];
  recommendations: AdaptiveRecommendations;
  alerts: StudyAlert[];
  replanRequired: boolean;
};
