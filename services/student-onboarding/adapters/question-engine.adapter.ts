/**
 * Student Onboarding — Question Engine adapter.
 */

import type { IQuestionEngineOnboardingAdapter } from "@/types/student-onboarding";
import { questionEngine } from "@/services/question-engine";
import { clamp } from "../utils/onboarding.utils";

export function createQuestionEngineOnboardingAdapter(): IQuestionEngineOnboardingAdapter {
  return {
    getEngine() {
      return questionEngine;
    },

    estimateQuestionBaseline(certificationId, knowledgeScore) {
      const estimatedAccuracy = clamp(knowledgeScore / 100, 0.1, 0.95);
      const recommendedDailyQuestions = knowledgeScore < 40 ? 15 : knowledgeScore < 70 ? 25 : 35;

      return {
        estimatedAccuracy,
        recommendedDailyQuestions,
      };
    },
  };
}

export const questionEngineOnboardingAdapter = createQuestionEngineOnboardingAdapter();
