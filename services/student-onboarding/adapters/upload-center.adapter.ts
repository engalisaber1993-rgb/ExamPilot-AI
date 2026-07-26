/**
 * Student Onboarding — Upload Center adapter.
 */

import type { IUploadCenterOnboardingAdapter } from "@/types/student-onboarding";
import { uploadEngine } from "@/services/upload-center";

export function createUploadCenterOnboardingAdapter(): IUploadCenterOnboardingAdapter {
  return {
    getEngine() {
      return uploadEngine;
    },

    checkContentReadiness(_certificationId) {
      return {
        hasUploadedContent: false,
        resourceCount: 0,
      };
    },
  };
}

export const uploadCenterOnboardingAdapter = createUploadCenterOnboardingAdapter();
