/**
 * Student Onboarding — Step 6 Journey State Engine.
 */

import type {
  IJourneyStateEngine,
  IOnboardingStore,
  InitialAssessmentProfile,
  JourneyState,
  OnboardingContext,
} from "@/types/student-onboarding";
import { StudentJourneyPhase } from "@/types/student-onboarding";
import {
  createServiceError,
  daysBetween,
  nowIso,
  success,
} from "../utils/onboarding.utils";
import { OnboardingErrorCode } from "@/types/student-onboarding";

export function createJourneyStateEngine(store: IOnboardingStore): IJourneyStateEngine {
  return {
    initializeJourney(context, assessment) {
      const phase = this.getRecommendedPhase(
        assessment.estimatedReadiness,
        daysBetween(nowIso(), context.profile.certification.examDate)
      );

      const state: JourneyState = {
        userId: context.profile.userId,
        certificationId: context.profile.certification.certificationId,
        phase,
        previousPhase: StudentJourneyPhase.NOT_STARTED,
        transitionedAt: nowIso(),
        metadata: {
          readinessScore: assessment.estimatedReadiness,
          examDate: context.profile.certification.examDate,
          experienceLevel: context.profile.certification.experienceLevel,
          currentKnowledge: context.profile.certification.currentKnowledge,
          onboardingSessionId: context.session.id,
        },
      };

      return success(state);
    },

    async transitionPhase(userId, targetPhase) {
      const existing = await store.getJourneyState(userId);
      if (!existing.success) return existing;

      if (!existing.data) {
        return {
          success: false,
          error: createServiceError(
            OnboardingErrorCode.NOT_FOUND,
            "Journey state not found for user"
          ),
        };
      }

      const updated: JourneyState = {
        ...existing.data,
        previousPhase: existing.data.phase,
        phase: targetPhase,
        transitionedAt: nowIso(),
      };

      return store.saveJourneyState(updated);
    },

    getRecommendedPhase(readinessScore, daysUntilExam) {
      if (readinessScore >= 85 && daysUntilExam <= 14) {
        return StudentJourneyPhase.EXAM_READY;
      }
      if (readinessScore >= 70 && daysUntilExam <= 30) {
        return StudentJourneyPhase.MOCK_EXAM;
      }
      if (readinessScore >= 50) {
        return StudentJourneyPhase.PRACTICE;
      }
      if (readinessScore >= 30) {
        return StudentJourneyPhase.REVIEW;
      }
      return StudentJourneyPhase.LEARNING;
    },
  };
}
