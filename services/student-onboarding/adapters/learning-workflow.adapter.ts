/**
 * Student Onboarding — Learning Workflow adapter.
 */

import type {
  ILearningWorkflowOnboardingAdapter,
  InitialAssessmentProfile,
  LearningPlanBundle,
  OnboardingProfile,
} from "@/types/student-onboarding";
import type { WorkflowContext } from "@/types/learning-workflow";
import { PlanGranularity } from "@/types/learning-workflow";
import { learningWorkflowService } from "@/services/learning-workflow";
import { aiBrainOnboardingAdapter } from "./ai-brain.adapter";
import { createServiceError, nowIso, success } from "../utils/onboarding.utils";
import { OnboardingErrorCode } from "@/types/student-onboarding";

export function createLearningWorkflowOnboardingAdapter(): ILearningWorkflowOnboardingAdapter {
  return {
    buildWorkflowContext(profile, assessment) {
      const studentProfile = aiBrainOnboardingAdapter.buildStudentProfile(profile);

      const weakAreas = assessment.weakAreas.map((a) => ({
        topicId: a.id,
        domainId: a.domainId,
        topicName: a.name,
        accuracy: a.score / 100,
        attemptsCount: 0,
        masteryLevel: a.score,
      }));

      const strongAreas = assessment.strongAreas.map((a) => ({
        topicId: a.id,
        domainId: a.domainId,
        topicName: a.name,
        accuracy: a.score / 100,
        attemptsCount: 0,
        masteryLevel: a.score,
      }));

      const base = {
        userId: profile.userId,
        certificationId: profile.certification.certificationId,
        studentProfile,
        examDate: profile.certification.examDate,
        targetScore: profile.certification.targetScore,
        currentReadiness: assessment.estimatedReadiness,
        weakAreas,
        strongAreas,
        studyTimePerDayMinutes: profile.dailyStudyMinutes,
        certificationMetadata: {
          id: profile.certification.certificationId,
          slug: profile.certification.certificationId,
          name: profile.certification.certificationId,
          shortName: profile.certification.certificationId,
          description: "",
        },
      };

      return learningWorkflowService.buildContext(base);
    },

    async generateLearningPlan(context) {
      const dailyResult = await learningWorkflowService.studyPlanner.generatePlan(
        context,
        { granularity: PlanGranularity.DAILY }
      );
      if (!dailyResult.success) {
        return {
          success: false,
          error: createServiceError(
            OnboardingErrorCode.PLAN_GENERATION_FAILED,
            dailyResult.error.message
          ),
        };
      }

      const weeklyResult = await learningWorkflowService.studyPlanner.generatePlan(
        context,
        { granularity: PlanGranularity.WEEKLY }
      );
      if (!weeklyResult.success) {
        return {
          success: false,
          error: createServiceError(
            OnboardingErrorCode.PLAN_GENERATION_FAILED,
            weeklyResult.error.message
          ),
        };
      }

      const monthlyResult = await learningWorkflowService.studyPlanner.generatePlan(
        context,
        { granularity: PlanGranularity.MONTHLY }
      );
      if (!monthlyResult.success) {
        return {
          success: false,
          error: createServiceError(
            OnboardingErrorCode.PLAN_GENERATION_FAILED,
            monthlyResult.error.message
          ),
        };
      }

      const scheduleResult = await learningWorkflowService.studyPlanner.generateSchedule(
        context
      );
      if (!scheduleResult.success) {
        return {
          success: false,
          error: createServiceError(
            OnboardingErrorCode.PLAN_GENERATION_FAILED,
            scheduleResult.error.message
          ),
        };
      }

      const reviewResult = await learningWorkflowService.reviewPlanner.generateReviewSchedule(
        context
      );
      if (!reviewResult.success) {
        return {
          success: false,
          error: createServiceError(
            OnboardingErrorCode.PLAN_GENERATION_FAILED,
            reviewResult.error.message
          ),
        };
      }

      const bundle: LearningPlanBundle = {
        dailyPlan: dailyResult.data.daily!,
        weeklyPlan: weeklyResult.data.weekly!,
        monthlyPlan: monthlyResult.data.monthly!,
        reviewSchedule: reviewResult.data,
        flashcardSchedule: scheduleResult.data.flashcardSchedule,
        practiceSchedule: scheduleResult.data.questionSchedule,
        mockExamSchedule: scheduleResult.data.mockExamSchedule,
        aiTutorSessions: buildAiTutorSessions(context, assessmentFromContext(context)),
        generatedAt: nowIso(),
      };

      return success(bundle);
    },

    async orchestrateWorkflow(context) {
      const result = await learningWorkflowService.orchestrate(context);
      if (!result.success) {
        return {
          success: false,
          error: createServiceError(
            OnboardingErrorCode.PLAN_GENERATION_FAILED,
            result.error.message
          ),
        };
      }
      return success(result.data);
    },
  };
}

function assessmentFromContext(context: WorkflowContext): InitialAssessmentProfile {
  return {
    knowledgeLevel: context.studentProfile.currentLevel,
    knowledgeLevelScore: context.currentReadiness,
    weakAreas: context.weakAreas.map((a) => ({
      id: a.topicId,
      name: a.topicName,
      score: a.masteryLevel,
      domainId: a.domainId,
    })),
    strongAreas: context.strongAreas.map((a) => ({
      id: a.topicId,
      name: a.topicName,
      score: a.masteryLevel,
      domainId: a.domainId,
    })),
    learningStyle: context.studentProfile.learningStyle,
    estimatedReadiness: context.currentReadiness,
    studyDurationDays: 30,
    recommendedDifficulty: "adaptive",
    generatedAt: nowIso(),
    rationale: "",
  };
}

function buildAiTutorSessions(
  context: WorkflowContext,
  assessment: InitialAssessmentProfile
) {
  const weakTopics = assessment.weakAreas.slice(0, 3);
  const sessionMinutes = Math.min(30, Math.floor(context.studyTimePerDayMinutes / 4));

  return weakTopics.map((area, index) => ({
    id: `tutor_${context.userId}_${index}`,
    topicId: area.domainId ?? area.id,
    topicName: area.name,
    scheduledAt: new Date(Date.now() + (index + 1) * 24 * 60 * 60 * 1000).toISOString(),
    durationMinutes: sessionMinutes,
    focus: `Strengthen understanding of ${area.name}`,
    priority: index === 0 ? ("high" as const) : ("medium" as const),
  }));
}

export const learningWorkflowOnboardingAdapter = createLearningWorkflowOnboardingAdapter();
