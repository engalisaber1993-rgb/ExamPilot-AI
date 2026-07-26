/**
 * Student Onboarding & Learning Journey — service interface contracts.
 */

import type {
  AccountCreatedInput,
  OnboardingContext,
  OnboardingOutput,
  OnboardingSession,
  OnboardingStepInput,
} from "./context";
import type { OnboardingEvent, OnboardingEventHandler } from "./events";
import type { OnboardingEventType } from "./enums";
import type {
  OnboardingStep,
  OnboardingPhase,
  StudentJourneyPhase,
} from "./enums";
import type {
  DashboardState,
  InitialAssessmentProfile,
  JourneyState,
  LearningPlanBundle,
  OnboardingProfile,
} from "./models";
import type { OnboardingServiceResult } from "./result";
import type { IOnboardingStore } from "./store";
import type { OnboardingAdapterDependencies } from "./integration";

/** Internal typed event bus for onboarding module events. */
export interface IOnboardingEventBus {
  publish(event: OnboardingEvent): Promise<void>;
  publishTyped<T extends OnboardingEventType>(
    type: T,
    base: Omit<OnboardingEvent, "type" | "payload"> & {
      payload: import("./events").OnboardingEventPayloadMap[T];
    }
  ): Promise<void>;
  subscribe<T extends OnboardingEventType>(
    type: T,
    handler: OnboardingEventHandler<Extract<OnboardingEvent, { type: T }>>
  ): () => void;
  subscribeAll(handler: OnboardingEventHandler): () => void;
  clear(): void;
}

/** Step 1 — profile & locale setup engine. */
export interface IProfileSetupEngine {
  initializeSession(input: AccountCreatedInput): OnboardingSession;
  applyStep(
    session: OnboardingSession,
    input: OnboardingStepInput
  ): OnboardingServiceResult<OnboardingSession>;
  isPhaseComplete(session: OnboardingSession): boolean;
  buildProfileSetup(session: OnboardingSession): import("./context").ProfileSetupData | null;
}

/** Step 2 — certification & goals engine. */
export interface ICertificationSetupEngine {
  applyStep(
    session: OnboardingSession,
    input: OnboardingStepInput
  ): Promise<OnboardingServiceResult<OnboardingSession>>;
  isPhaseComplete(session: OnboardingSession): boolean;
  validateSetup(
    session: OnboardingSession
  ): Promise<OnboardingServiceResult<import("./context").CertificationSetupData>>;
}

/** Step 3 — AI initial assessment engine. */
export interface IAssessmentEngine {
  generateProfile(
    context: OnboardingContext
  ): Promise<OnboardingServiceResult<InitialAssessmentProfile>>;
}

/** Step 4 — learning plan generation engine. */
export interface ILearningPlanEngine {
  generatePlan(
    context: OnboardingContext,
    assessment: InitialAssessmentProfile
  ): Promise<OnboardingServiceResult<LearningPlanBundle>>;
}

/** Step 5 — dashboard state generation engine. */
export interface IDashboardStateEngine {
  generateState(
    context: OnboardingContext,
    plan: LearningPlanBundle
  ): Promise<OnboardingServiceResult<DashboardState>>;
}

/** Step 6 — student journey state engine. */
export interface IJourneyStateEngine {
  initializeJourney(
    context: OnboardingContext,
    assessment: InitialAssessmentProfile
  ): OnboardingServiceResult<JourneyState>;
  transitionPhase(
    userId: string,
    targetPhase: StudentJourneyPhase
  ): Promise<OnboardingServiceResult<JourneyState>>;
  getRecommendedPhase(readinessScore: number, daysUntilExam: number): StudentJourneyPhase;
}

/** Workflow orchestrator — coordinates all six onboarding steps. */
export interface IOnboardingWorkflowEngine {
  start(input: AccountCreatedInput): Promise<OnboardingServiceResult<OnboardingSession>>;
  advanceStep(
    sessionId: string,
    input: OnboardingStepInput
  ): Promise<OnboardingServiceResult<OnboardingSession>>;
  runAssessment(sessionId: string): Promise<OnboardingServiceResult<InitialAssessmentProfile>>;
  generateLearningPlan(sessionId: string): Promise<OnboardingServiceResult<LearningPlanBundle>>;
  generateDashboard(sessionId: string): Promise<OnboardingServiceResult<DashboardState>>;
  initializeJourney(sessionId: string): Promise<OnboardingServiceResult<JourneyState>>;
  complete(sessionId: string): Promise<OnboardingServiceResult<OnboardingOutput>>;
  getNextStep(session: OnboardingSession): OnboardingStep | null;
  getCurrentPhase(session: OnboardingSession): OnboardingPhase;
}

/** Top-level Student Onboarding service facade. */
export interface IStudentOnboardingService {
  profileSetup: IProfileSetupEngine;
  certificationSetup: ICertificationSetupEngine;
  assessment: IAssessmentEngine;
  learningPlan: ILearningPlanEngine;
  dashboardState: IDashboardStateEngine;
  journeyState: IJourneyStateEngine;
  workflow: IOnboardingWorkflowEngine;
  eventBus: IOnboardingEventBus;

  startOnboarding(input: AccountCreatedInput): Promise<OnboardingServiceResult<OnboardingSession>>;
  submitStep(
    sessionId: string,
    input: OnboardingStepInput
  ): Promise<OnboardingServiceResult<OnboardingSession>>;
  finalizeOnboarding(sessionId: string): Promise<OnboardingServiceResult<OnboardingOutput>>;
  getSession(sessionId: string): Promise<OnboardingServiceResult<OnboardingSession | null>>;
  getJourneyState(userId: string): Promise<OnboardingServiceResult<JourneyState | null>>;
  buildProfile(session: OnboardingSession): OnboardingServiceResult<OnboardingProfile>;
}

export type StudentOnboardingDependencies = {
  store?: IOnboardingStore;
  adapters?: OnboardingAdapterDependencies;
  eventBus?: IOnboardingEventBus;
};

/** Module configuration defaults. */
export type OnboardingConfig = {
  defaultTargetScore: number;
  minStudyHoursPerDay: number;
  maxStudyHoursPerDay: number;
  assessmentPassThreshold: number;
};

export const DEFAULT_ONBOARDING_CONFIG: OnboardingConfig = {
  defaultTargetScore: 80,
  minStudyHoursPerDay: 0.5,
  maxStudyHoursPerDay: 8,
  assessmentPassThreshold: 40,
};
