/**
 * Student Onboarding — Workflow Orchestrator Engine.
 * Coordinates all six onboarding phases in sequence.
 */

import type {
  AccountCreatedInput,
  IAssessmentEngine,
  ICertificationSetupEngine,
  IDashboardStateEngine,
  IJourneyStateEngine,
  ILearningPlanEngine,
  IOnboardingEventBus,
  IOnboardingStore,
  IOnboardingWorkflowEngine,
  IPlatformOnboardingAdapter,
  IProfileSetupEngine,
  OnboardingContext,
  OnboardingOutput,
  OnboardingSession,
  OnboardingStepInput,
} from "@/types/student-onboarding";
import {
  ONBOARDING_STEP_ORDER,
  OnboardingEventType,
  OnboardingPhase,
  OnboardingStatus,
  OnboardingStep,
  STEP_TO_PHASE,
  OnboardingErrorCode,
} from "@/types/student-onboarding";
import { createOnboardingProfile } from "./factory/onboarding.factory";
import {
  createServiceError,
  generateEventId,
  nowIso,
  success,
} from "./utils/onboarding.utils";

export type OnboardingWorkflowDependencies = {
  store: IOnboardingStore;
  eventBus: IOnboardingEventBus;
  profileSetup: IProfileSetupEngine;
  certificationSetup: ICertificationSetupEngine;
  assessment: IAssessmentEngine;
  learningPlan: ILearningPlanEngine;
  dashboardState: IDashboardStateEngine;
  journeyState: IJourneyStateEngine;
  platform: IPlatformOnboardingAdapter;
};

export function createOnboardingWorkflowEngine(
  deps: OnboardingWorkflowDependencies
): IOnboardingWorkflowEngine {
  const {
    store,
    eventBus,
    profileSetup,
    certificationSetup,
    assessment,
    learningPlan,
    dashboardState,
    journeyState,
    platform,
  } = deps;

  return {
    async start(input) {
      const session = profileSetup.initializeSession(input);
      const saveResult = await store.saveSession(session);
      if (!saveResult.success) return saveResult;

      await platform.publishUserCreated(input.userId, input.email, session.id);

      await eventBus.publishTyped(OnboardingEventType.SESSION_STARTED, {
        eventId: generateEventId(),
        sessionId: session.id,
        userId: input.userId,
        occurredAt: nowIso(),
        payload: { session },
      });

      return success(session);
    },

    async advanceStep(sessionId, input) {
      const sessionResult = await store.getSession(sessionId);
      if (!sessionResult.success) return sessionResult;
      if (!sessionResult.data) {
        return {
          success: false,
          error: createServiceError(OnboardingErrorCode.NOT_FOUND, "Session not found"),
        };
      }

      const session = sessionResult.data;

      if (session.status === OnboardingStatus.COMPLETED) {
        return {
          success: false,
          error: createServiceError(
            OnboardingErrorCode.ALREADY_COMPLETED,
            "Onboarding already completed"
          ),
        };
      }

      const stepResult = isProfileStep(input.step)
        ? profileSetup.applyStep(session, input)
        : await certificationSetup.applyStep(session, input);

      if (!stepResult.success) return stepResult;

      const updated = stepResult.data;

      if (isProfileStep(input.step) && profileSetup.isPhaseComplete(updated)) {
        await emitPhaseComplete(eventBus, updated, OnboardingPhase.STEP_1_PROFILE);
      }

      if (!isProfileStep(input.step) && certificationSetup.isPhaseComplete(updated)) {
        await emitPhaseComplete(eventBus, updated, OnboardingPhase.STEP_2_CERTIFICATION);
        await platform.publishProgramSelected(
          updated.userId,
          updated.certificationSetup!.certificationId,
          updated.id
        );
      }

      const targetStep = mapInputToStep(input.step);
      await emitStepComplete(eventBus, updated, targetStep);

      const saveResult = await store.saveSession(updated);
      return saveResult;
    },

    async runAssessment(sessionId) {
      const contextResult = await buildContext(store, sessionId);
      if (!contextResult.success) return contextResult;

      const result = await assessment.generateProfile(contextResult.data);
      if (!result.success) return result;

      const session = contextResult.data.session;
      const updated: OnboardingSession = {
        ...session,
        assessment: result.data,
        completedSteps: markStep(session.completedSteps, OnboardingStep.AI_ASSESSMENT),
        currentStep: OnboardingStep.LEARNING_PLAN,
        currentPhase: OnboardingPhase.STEP_4_LEARNING_PLAN,
        status: OnboardingStatus.PLAN_GENERATING,
        updatedAt: nowIso(),
      };

      await store.saveSession(updated);
      await emitPhaseComplete(eventBus, updated, OnboardingPhase.STEP_3_ASSESSMENT);

      await eventBus.publishTyped(OnboardingEventType.ASSESSMENT_GENERATED, {
        eventId: generateEventId(),
        sessionId: updated.id,
        userId: updated.userId,
        occurredAt: nowIso(),
        payload: { assessment: result.data, profile: contextResult.data.profile },
      });

      return success(result.data);
    },

    async generateLearningPlan(sessionId) {
      const contextResult = await buildContext(store, sessionId);
      if (!contextResult.success) return contextResult;

      if (!contextResult.data.session.assessment) {
        return {
          success: false,
          error: createServiceError(
            OnboardingErrorCode.STEP_OUT_OF_ORDER,
            "Assessment must be completed before generating learning plan"
          ),
        };
      }

      const result = await learningPlan.generatePlan(
        contextResult.data,
        contextResult.data.session.assessment
      );
      if (!result.success) return result;

      const session = contextResult.data.session;
      const updated: OnboardingSession = {
        ...session,
        learningPlan: result.data,
        completedSteps: markStep(session.completedSteps, OnboardingStep.LEARNING_PLAN),
        currentStep: OnboardingStep.DASHBOARD_STATE,
        currentPhase: OnboardingPhase.STEP_5_DASHBOARD,
        updatedAt: nowIso(),
      };

      await store.saveSession(updated);
      await emitPhaseComplete(eventBus, updated, OnboardingPhase.STEP_4_LEARNING_PLAN);

      await eventBus.publishTyped(OnboardingEventType.LEARNING_PLAN_GENERATED, {
        eventId: generateEventId(),
        sessionId: updated.id,
        userId: updated.userId,
        occurredAt: nowIso(),
        payload: { plan: result.data, profile: contextResult.data.profile },
      });

      return success(result.data);
    },

    async generateDashboard(sessionId) {
      const contextResult = await buildContext(store, sessionId);
      if (!contextResult.success) return contextResult;

      if (!contextResult.data.session.learningPlan) {
        return {
          success: false,
          error: createServiceError(
            OnboardingErrorCode.STEP_OUT_OF_ORDER,
            "Learning plan must be generated before dashboard"
          ),
        };
      }

      const result = await dashboardState.generateState(
        contextResult.data,
        contextResult.data.session.learningPlan
      );
      if (!result.success) return result;

      const session = contextResult.data.session;
      const updated: OnboardingSession = {
        ...session,
        dashboardState: result.data,
        completedSteps: markStep(session.completedSteps, OnboardingStep.DASHBOARD_STATE),
        currentStep: OnboardingStep.JOURNEY_STATE,
        currentPhase: OnboardingPhase.STEP_6_JOURNEY,
        updatedAt: nowIso(),
      };

      await store.saveSession(updated);
      await emitPhaseComplete(eventBus, updated, OnboardingPhase.STEP_5_DASHBOARD);

      await eventBus.publishTyped(OnboardingEventType.DASHBOARD_READY, {
        eventId: generateEventId(),
        sessionId: updated.id,
        userId: updated.userId,
        occurredAt: nowIso(),
        payload: { dashboardState: result.data, profile: contextResult.data.profile },
      });

      return success(result.data);
    },

    async initializeJourney(sessionId) {
      const contextResult = await buildContext(store, sessionId);
      if (!contextResult.success) return contextResult;

      if (!contextResult.data.session.assessment) {
        return {
          success: false,
          error: createServiceError(
            OnboardingErrorCode.STEP_OUT_OF_ORDER,
            "Assessment required before journey initialization"
          ),
        };
      }

      const result = journeyState.initializeJourney(
        contextResult.data,
        contextResult.data.session.assessment
      );
      if (!result.success) return result;

      await store.saveJourneyState(result.data);

      const session = contextResult.data.session;
      const updated: OnboardingSession = {
        ...session,
        journeyPhase: result.data.phase,
        completedSteps: markStep(session.completedSteps, OnboardingStep.JOURNEY_STATE),
        currentStep: OnboardingStep.COMPLETED,
        updatedAt: nowIso(),
      };

      await store.saveSession(updated);

      await eventBus.publishTyped(OnboardingEventType.JOURNEY_INITIALIZED, {
        eventId: generateEventId(),
        sessionId: updated.id,
        userId: updated.userId,
        occurredAt: nowIso(),
        payload: { journeyPhase: result.data.phase, session: updated },
      });

      return success(result.data);
    },

    async complete(sessionId) {
      const contextResult = await buildContext(store, sessionId);
      if (!contextResult.success) return contextResult;

      const session = contextResult.data.session;

      if (!session.assessment || !session.learningPlan || !session.dashboardState) {
        return {
          success: false,
          error: createServiceError(
            OnboardingErrorCode.VALIDATION_FAILED,
            "All onboarding phases must be completed"
          ),
        };
      }

      const journeyResult = await this.initializeJourney(sessionId);
      if (!journeyResult.success) return journeyResult;

      const completedAt = nowIso();
      const finalSession: OnboardingSession = {
        ...session,
        status: OnboardingStatus.COMPLETED,
        currentStep: OnboardingStep.COMPLETED,
        completedSteps: markStep(session.completedSteps, OnboardingStep.COMPLETED),
        journeyPhase: journeyResult.data.phase,
        completedAt,
        updatedAt: completedAt,
      };

      await store.saveSession(finalSession);

      const output: OnboardingOutput = {
        session: finalSession,
        profile: contextResult.data.profile,
        assessment: session.assessment,
        learningPlan: session.learningPlan,
        dashboardState: session.dashboardState,
        journeyPhase: journeyResult.data.phase,
        completedAt,
      };

      await eventBus.publishTyped(OnboardingEventType.ONBOARDING_COMPLETED, {
        eventId: generateEventId(),
        sessionId: finalSession.id,
        userId: finalSession.userId,
        occurredAt: completedAt,
        payload: {
          session: finalSession,
          profile: contextResult.data.profile,
          journeyPhase: journeyResult.data.phase,
        },
      });

      return success(output);
    },

    getNextStep(session) {
      const currentIndex = ONBOARDING_STEP_ORDER.indexOf(session.currentStep);
      if (currentIndex < 0 || currentIndex >= ONBOARDING_STEP_ORDER.length - 1) {
        return null;
      }
      return ONBOARDING_STEP_ORDER[currentIndex + 1] ?? null;
    },

    getCurrentPhase(session) {
      return STEP_TO_PHASE[session.currentStep] ?? session.currentPhase;
    },
  };
}

function isProfileStep(step: string): boolean {
  const profileSteps = new Set([
    "language_selection",
    "country",
    "timezone",
    "preferred_study_language",
    "original_content_language",
  ]);
  return profileSteps.has(step);
}

function mapInputToStep(step: string): OnboardingStep {
  const normalized = step as OnboardingStep;
  if (ONBOARDING_STEP_ORDER.includes(normalized)) return normalized;
  return OnboardingStep.ACCOUNT_CREATED;
}

function markStep(completed: OnboardingStep[], step: OnboardingStep): OnboardingStep[] {
  return completed.includes(step) ? completed : [...completed, step];
}

async function buildContext(store: IOnboardingStore, sessionId: string) {
  const sessionResult = await store.getSession(sessionId);
  if (!sessionResult.success) return sessionResult;

  const session = sessionResult.data;
  if (!session) {
    return {
      success: false as const,
      error: createServiceError(OnboardingErrorCode.NOT_FOUND, "Session not found"),
    };
  }

  if (!session.profileSetup || !session.certificationSetup) {
    return {
      success: false as const,
      error: createServiceError(
        OnboardingErrorCode.VALIDATION_FAILED,
        "Profile and certification setup must be complete"
      ),
    };
  }

  const profile = createOnboardingProfile(
    {
      userId: session.userId,
      email: session.email,
      name: session.name,
      createdAt: session.startedAt,
    },
    session.profileSetup,
    session.certificationSetup
  );

  const context: OnboardingContext = {
    session,
    profile,
    account: {
      userId: session.userId,
      email: session.email,
      name: session.name,
      createdAt: session.startedAt,
    },
  };

  return success(context);
}

async function emitStepComplete(
  eventBus: IOnboardingEventBus,
  session: OnboardingSession,
  step: OnboardingStep
) {
  await eventBus.publishTyped(OnboardingEventType.STEP_COMPLETED, {
    eventId: generateEventId(),
    sessionId: session.id,
    userId: session.userId,
    occurredAt: nowIso(),
    payload: { step, session },
  });
}

async function emitPhaseComplete(
  eventBus: IOnboardingEventBus,
  session: OnboardingSession,
  phase: OnboardingPhase
) {
  await eventBus.publishTyped(OnboardingEventType.PHASE_COMPLETED, {
    eventId: generateEventId(),
    sessionId: session.id,
    userId: session.userId,
    occurredAt: nowIso(),
    payload: { phase, session },
  });
}
