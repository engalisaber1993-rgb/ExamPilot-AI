/**
 * Student Onboarding & Learning Journey — internal event types.
 */

import type { OnboardingEventType, OnboardingPhase, OnboardingStep, StudentJourneyPhase } from "./enums";
import type {
  DashboardState,
  InitialAssessmentProfile,
  LearningPlanBundle,
  OnboardingProfile,
} from "./models";
import type { OnboardingSession } from "./context";

export type OnboardingEventBase = {
  eventId: string;
  sessionId: string;
  userId: string;
  occurredAt: string;
};

export type SessionStartedEvent = OnboardingEventBase & {
  type: typeof OnboardingEventType.SESSION_STARTED;
  payload: { session: OnboardingSession };
};

export type StepCompletedEvent = OnboardingEventBase & {
  type: typeof OnboardingEventType.STEP_COMPLETED;
  payload: { step: OnboardingStep; session: OnboardingSession };
};

export type PhaseCompletedEvent = OnboardingEventBase & {
  type: typeof OnboardingEventType.PHASE_COMPLETED;
  payload: { phase: OnboardingPhase; session: OnboardingSession };
};

export type AssessmentGeneratedEvent = OnboardingEventBase & {
  type: typeof OnboardingEventType.ASSESSMENT_GENERATED;
  payload: { assessment: InitialAssessmentProfile; profile: OnboardingProfile };
};

export type LearningPlanGeneratedEvent = OnboardingEventBase & {
  type: typeof OnboardingEventType.LEARNING_PLAN_GENERATED;
  payload: { plan: LearningPlanBundle; profile: OnboardingProfile };
};

export type DashboardReadyEvent = OnboardingEventBase & {
  type: typeof OnboardingEventType.DASHBOARD_READY;
  payload: { dashboardState: DashboardState; profile: OnboardingProfile };
};

export type JourneyInitializedEvent = OnboardingEventBase & {
  type: typeof OnboardingEventType.JOURNEY_INITIALIZED;
  payload: { journeyPhase: StudentJourneyPhase; session: OnboardingSession };
};

export type OnboardingCompletedEvent = OnboardingEventBase & {
  type: typeof OnboardingEventType.ONBOARDING_COMPLETED;
  payload: {
    session: OnboardingSession;
    profile: OnboardingProfile;
    journeyPhase: StudentJourneyPhase;
  };
};

export type OnboardingFailedEvent = OnboardingEventBase & {
  type: typeof OnboardingEventType.ONBOARDING_FAILED;
  payload: { step: OnboardingStep; message: string; code: string };
};

/** Discriminated union of all onboarding module events. */
export type OnboardingEvent =
  | SessionStartedEvent
  | StepCompletedEvent
  | PhaseCompletedEvent
  | AssessmentGeneratedEvent
  | LearningPlanGeneratedEvent
  | DashboardReadyEvent
  | JourneyInitializedEvent
  | OnboardingCompletedEvent
  | OnboardingFailedEvent;

export type OnboardingEventPayloadMap = {
  [OnboardingEventType.SESSION_STARTED]: SessionStartedEvent["payload"];
  [OnboardingEventType.STEP_COMPLETED]: StepCompletedEvent["payload"];
  [OnboardingEventType.PHASE_COMPLETED]: PhaseCompletedEvent["payload"];
  [OnboardingEventType.ASSESSMENT_GENERATED]: AssessmentGeneratedEvent["payload"];
  [OnboardingEventType.LEARNING_PLAN_GENERATED]: LearningPlanGeneratedEvent["payload"];
  [OnboardingEventType.DASHBOARD_READY]: DashboardReadyEvent["payload"];
  [OnboardingEventType.JOURNEY_INITIALIZED]: JourneyInitializedEvent["payload"];
  [OnboardingEventType.ONBOARDING_COMPLETED]: OnboardingCompletedEvent["payload"];
  [OnboardingEventType.ONBOARDING_FAILED]: OnboardingFailedEvent["payload"];
};

export type OnboardingEventHandler<T extends OnboardingEvent = OnboardingEvent> = (
  event: T
) => void | Promise<void>;
