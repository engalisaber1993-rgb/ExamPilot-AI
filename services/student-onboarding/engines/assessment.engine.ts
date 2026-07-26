/**
 * Student Onboarding — Step 3 AI Initial Assessment Engine.
 */

import type {
  IAiBrainOnboardingAdapter,
  IAssessmentEngine,
  IQuestionEngineOnboardingAdapter,
  IUploadCenterOnboardingAdapter,
  OnboardingContext,
} from "@/types/student-onboarding";
import { createServiceError, nowIso, success } from "../utils/onboarding.utils";
import { OnboardingErrorCode } from "@/types/student-onboarding";

export function createAssessmentEngine(
  aiBrain: IAiBrainOnboardingAdapter,
  questionEngine: IQuestionEngineOnboardingAdapter,
  uploadCenter: IUploadCenterOnboardingAdapter
): IAssessmentEngine {
  return {
    async generateProfile(context) {
      try {
        const assessment = aiBrain.runInitialAssessment(context);

        const baseline = questionEngine.estimateQuestionBaseline(
          context.profile.certification.certificationId,
          assessment.knowledgeLevelScore
        );

        const contentStatus = uploadCenter.checkContentReadiness(
          context.profile.certification.certificationId
        );

        const enriched = {
          ...assessment,
          rationale: [
            assessment.rationale,
            `Estimated practice accuracy: ${Math.round(baseline.estimatedAccuracy * 100)}%.`,
            `Recommended daily questions: ${baseline.recommendedDailyQuestions}.`,
            contentStatus.hasUploadedContent
              ? `${contentStatus.resourceCount} uploaded resources available.`
              : "Platform content will be used for study materials.",
          ]
            .filter(Boolean)
            .join(" "),
          generatedAt: nowIso(),
        };

        return success(enriched);
      } catch (err) {
        return {
          success: false,
          error: createServiceError(
            OnboardingErrorCode.ASSESSMENT_FAILED,
            "Failed to generate initial assessment",
            { cause: String(err) }
          ),
        };
      }
    },
  };
}
