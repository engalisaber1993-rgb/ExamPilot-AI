/**
 * Community platform — AI Tutor adapter.
 */

import type { ICommunityAiTutorAdapter } from "@/types/community-platform";
import type { IAiTutorService } from "@/types/ai-tutor";

import { success, validationFailed } from "../utils/community.utils";

export function createCommunityAiTutorAdapter(
  aiTutorService?: IAiTutorService
): ICommunityAiTutorAdapter {
  void aiTutorService;

  return {
    async resolveSessionRef(sessionId) {
      return success({ resourceId: sessionId, resourceType: "ai_tutor_session" });
    },
    async validateSessionShare(_userId, sessionId) {
      if (!sessionId) return validationFailed("Session ID required");
      return success(undefined as void);
    },
  };
}
