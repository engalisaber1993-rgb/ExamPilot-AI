/**
 * Platform Integration Layer — runtime state.
 * Tracks orchestration progress without coupling to engine internals.
 */

import type { BrainOutput } from "@/types/ai-brain";
import type { WorkflowAnalytics, WorkflowOutput } from "@/types/learning-workflow";
import type { PlatformEventType, PlatformLifecyclePhase } from "./enums";

export type PlatformDashboardSnapshot = {
  readinessScore: number;
  missionCount: number;
  uploadCount: number;
  questionCount: number;
  lastUpdatedAt: string;
};

/** Mutable runtime state for a platform session. */
export type PlatformState = {
  sessionId: string;
  phase: PlatformLifecyclePhase;
  lastEventType?: PlatformEventType;
  lastEventAt?: string;
  uploadIds: string[];
  processingIds: string[];
  publishedResourceIds: string[];
  questionIds: string[];
  flashcardCount: number;
  mockExamIds: string[];
  readinessScore: number;
  workflowOutput?: WorkflowOutput;
  brainOutput?: BrainOutput;
  analytics?: WorkflowAnalytics;
  dashboard?: PlatformDashboardSnapshot;
};

export type PlatformStatePatch = Partial<
  Omit<PlatformState, "sessionId">
>;
