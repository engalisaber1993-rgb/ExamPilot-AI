/**
 * Student Onboarding — Step 4 Learning Plan Engine.
 */

import type {
  ILearningPlanEngine,
  ILearningWorkflowOnboardingAdapter,
  IPlatformOnboardingAdapter,
  InitialAssessmentProfile,
  OnboardingContext,
} from "@/types/student-onboarding";
import { createServiceError, success } from "../utils/onboarding.utils";
import { OnboardingErrorCode } from "@/types/student-onboarding";

export function createLearningPlanEngine(
  workflowAdapter: ILearningWorkflowOnboardingAdapter,
  platformAdapter: IPlatformOnboardingAdapter
): ILearningPlanEngine {
  return {
    async generatePlan(context, assessment) {
      const workflowContext = workflowAdapter.buildWorkflowContext(
        context.profile,
        assessment
      );

      const planResult = await workflowAdapter.generateLearningPlan(workflowContext);
      if (!planResult.success) return planResult;

      const orchestrationResult =
        await workflowAdapter.orchestrateWorkflow(workflowContext);

      if (orchestrationResult.success) {
        planResult.data.workflowOutput = orchestrationResult.data;

        await platformAdapter.publishWorkflowUpdated(
          context.profile.userId,
          orchestrationResult.data,
          context.session.id
        );

        await platformAdapter.publishReadinessChanged(
          context.profile.userId,
          0,
          assessment.estimatedReadiness,
          context.session.id
        );
      }

      return success(planResult.data);
    },
  };
}
