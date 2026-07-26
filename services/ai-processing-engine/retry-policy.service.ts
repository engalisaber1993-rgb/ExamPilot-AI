/**
 * AI Processing Engine — retry policy service.
 */

import type { AiStageResult, IRetryPolicyService } from "@/types/ai-processing-engine";

export function createRetryPolicyService(): IRetryPolicyService {
  return {
    shouldRetry(stage, attempt, maxAttempts) {
      if (stage.success || stage.skipped) return false;
      if (attempt >= maxAttempts) return false;
      return stage.errors.every((e) => e.recoverable);
    },

    getBackoffMs(attempt) {
      return Math.min(1000 * 2 ** attempt, 30000);
    },
  };
}

export const retryPolicyService = createRetryPolicyService();
