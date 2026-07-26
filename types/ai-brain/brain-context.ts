import type { AIMemoryStore } from "./memory";
import type { ProgressSnapshot } from "./progress";
import type { StudentProfile } from "./student-profile";
import type { CertificationContent } from "./content";
import type { DailyRecommendations } from "./recommendation";
import type { PlannerOutput } from "./planner";
import type { ReadinessAssessment } from "./readiness";
import type { ProgressAnalysis } from "./progress";

/** Unified input context passed to the AI Brain orchestrator. */
export type BrainContext = {
  profile: StudentProfile;
  progress: ProgressSnapshot;
  content: CertificationContent;
  memory: AIMemoryStore;
};

/** Complete output from a full brain analysis cycle. */
export type BrainOutput = {
  profile: StudentProfile;
  progressAnalysis: ProgressAnalysis;
  recommendations: DailyRecommendations;
  planner: PlannerOutput;
  readiness: ReadinessAssessment;
  memory: AIMemoryStore;
  generatedAt: string;
};

/** Configuration for AI Brain engine behavior — tunable without code changes. */
export type BrainConfig = {
  masteryThreshold: number;
  weakDomainThreshold: number;
  strongDomainThreshold: number;
  forgottenDaysThreshold: number;
  passReadinessTarget: number;
  defaultSessionMinutes: number;
  maxRecommendations: number;
};

export const DEFAULT_BRAIN_CONFIG: BrainConfig = {
  masteryThreshold: 70,
  weakDomainThreshold: 65,
  strongDomainThreshold: 80,
  forgottenDaysThreshold: 14,
  passReadinessTarget: 85,
  defaultSessionMinutes: 30,
  maxRecommendations: 6,
};
