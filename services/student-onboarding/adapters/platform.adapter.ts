/**
 * Student Onboarding — Platform Integration adapter.
 */

import type { IPlatformOnboardingAdapter } from "@/types/student-onboarding";
import type { WorkflowOutput } from "@/types/learning-workflow";
import { platformEventBus } from "@/services/platform-integration";
import { PlatformEventType } from "@/types/platform-integration";
import { generateEventId, nowIso } from "../utils/onboarding.utils";

export function createPlatformOnboardingAdapter(): IPlatformOnboardingAdapter {
  return {
    getEventBus() {
      return platformEventBus;
    },

    async publishUserCreated(userId, email, sessionId) {
      await platformEventBus.publishTyped(PlatformEventType.USER_CREATED, {
        eventId: generateEventId(),
        sessionId,
        userId,
        occurredAt: nowIso(),
        payload: { userId, email },
      });
    },

    async publishProgramSelected(userId, certificationId, sessionId) {
      await platformEventBus.publishTyped(PlatformEventType.PROGRAM_SELECTED, {
        eventId: generateEventId(),
        sessionId,
        userId,
        certificationId,
        occurredAt: nowIso(),
        payload: { certificationId },
      });
    },

    async publishWorkflowUpdated(userId, workflowOutput, sessionId) {
      await platformEventBus.publishTyped(PlatformEventType.WORKFLOW_UPDATED, {
        eventId: generateEventId(),
        sessionId,
        userId,
        occurredAt: nowIso(),
        payload: { workflowOutput },
      });
    },

    async publishReadinessChanged(
      userId,
      previousScore,
      currentScore,
      sessionId
    ) {
      await platformEventBus.publishTyped(PlatformEventType.READINESS_CHANGED, {
        eventId: generateEventId(),
        sessionId,
        userId,
        occurredAt: nowIso(),
        payload: { previousScore, currentScore },
      });
    },
  };
}

export const platformOnboardingAdapter = createPlatformOnboardingAdapter();
