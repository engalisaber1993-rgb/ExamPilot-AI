/**
 * Student Onboarding & Learning Journey — top-level orchestrator service.
 */

import type {
  AccountCreatedInput,
  IStudentOnboardingService,
  OnboardingProfile,
  OnboardingSession,
  OnboardingStepInput,
  StudentOnboardingDependencies,
} from "@/types/student-onboarding";
import { DEFAULT_ONBOARDING_CONFIG } from "@/types/student-onboarding";
import { aiBrainOnboardingAdapter } from "./adapters/ai-brain.adapter";
import { certificationOnboardingAdapter } from "./adapters/certification.adapter";
import { learningWorkflowOnboardingAdapter } from "./adapters/learning-workflow.adapter";
import { platformOnboardingAdapter } from "./adapters/platform.adapter";
import { questionEngineOnboardingAdapter } from "./adapters/question-engine.adapter";
import { uploadCenterOnboardingAdapter } from "./adapters/upload-center.adapter";
import { createAssessmentEngine } from "./engines/assessment.engine";
import { createCertificationSetupEngine } from "./engines/certification-setup.engine";
import { dashboardStateEngine } from "./engines/dashboard-state.engine";
import { createJourneyStateEngine } from "./engines/journey-state.engine";
import { createLearningPlanEngine } from "./engines/learning-plan.engine";
import { profileSetupEngine } from "./engines/profile-setup.engine";
import { createOnboardingEventBus, onboardingEventBus } from "./event-bus";
import { createOnboardingProfile } from "./factory/onboarding.factory";
import { createOnboardingWorkflowEngine } from "./onboarding-workflow.engine";
import { prismaOnboardingStore } from "@/lib/repositories/default-stores";
import { createInMemoryOnboardingStore } from "./store/in-memory-onboarding.store";
import { createServiceError, success } from "./utils/onboarding.utils";
import { OnboardingErrorCode } from "@/types/student-onboarding";

export type { StudentOnboardingDependencies };

export function createStudentOnboardingService(
  deps: StudentOnboardingDependencies = {}
): IStudentOnboardingService {
  const store = deps.store ?? prismaOnboardingStore;
  const eventBus = deps.eventBus ?? onboardingEventBus;

  const aiBrain = deps.adapters?.aiBrain ?? aiBrainOnboardingAdapter;
  const certification = deps.adapters?.certification ?? certificationOnboardingAdapter;
  const learningWorkflow =
    deps.adapters?.learningWorkflow ?? learningWorkflowOnboardingAdapter;
  const questionEngine =
    deps.adapters?.questionEngine ?? questionEngineOnboardingAdapter;
  const uploadCenter = deps.adapters?.uploadCenter ?? uploadCenterOnboardingAdapter;
  const platform = deps.adapters?.platform ?? platformOnboardingAdapter;

  const profileSetup = profileSetupEngine;
  const certificationSetup = createCertificationSetupEngine(certification);
  const assessment = createAssessmentEngine(aiBrain, questionEngine, uploadCenter);
  const learningPlan = createLearningPlanEngine(learningWorkflow, platform);
  const dashboardState = dashboardStateEngine;
  const journeyState = createJourneyStateEngine(store);

  const workflow = createOnboardingWorkflowEngine({
    store,
    eventBus,
    profileSetup,
    certificationSetup,
    assessment,
    learningPlan,
    dashboardState,
    journeyState,
    platform,
  });

  return {
    profileSetup,
    certificationSetup,
    assessment,
    learningPlan,
    dashboardState,
    journeyState,
    workflow,
    eventBus,

    async startOnboarding(input) {
      return workflow.start(input);
    },

    async submitStep(sessionId, input) {
      return workflow.advanceStep(sessionId, input);
    },

    async finalizeOnboarding(sessionId) {
      const sessionResult = await store.getSession(sessionId);
      if (!sessionResult.success) return sessionResult;
      if (!sessionResult.data) {
        return {
          success: false,
          error: createServiceError(OnboardingErrorCode.NOT_FOUND, "Session not found"),
        };
      }

      const session = sessionResult.data;

      if (!session.assessment) {
        const assessmentResult = await workflow.runAssessment(sessionId);
        if (!assessmentResult.success) return assessmentResult;
      }

      if (!session.learningPlan) {
        const planResult = await workflow.generateLearningPlan(sessionId);
        if (!planResult.success) return planResult;
      }

      if (!session.dashboardState) {
        const dashboardResult = await workflow.generateDashboard(sessionId);
        if (!dashboardResult.success) return dashboardResult;
      }

      return workflow.complete(sessionId);
    },

    async getSession(sessionId) {
      return store.getSession(sessionId);
    },

    async getJourneyState(userId) {
      return store.getJourneyState(userId);
    },

    buildProfile(session) {
      if (!session.profileSetup || !session.certificationSetup) {
        return {
          success: false,
          error: createServiceError(
            OnboardingErrorCode.VALIDATION_FAILED,
            "Incomplete session data for profile build"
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

      return success(profile);
    },
  };
}

export const studentOnboardingService = createStudentOnboardingService();

export {
  createOnboardingEventBus,
  onboardingEventBus,
  createInMemoryOnboardingStore,
  prismaOnboardingStore,
  DEFAULT_ONBOARDING_CONFIG,
};
