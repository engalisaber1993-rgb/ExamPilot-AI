/**
 * Student Onboarding — Step 5 Dashboard State Engine.
 */

import type {
  DashboardRecommendation,
  DashboardState,
  IDashboardStateEngine,
  LearningPlanBundle,
  OnboardingContext,
  UpcomingTask,
} from "@/types/student-onboarding";
import { createServiceError, daysBetween, nowIso, success } from "../utils/onboarding.utils";
import { OnboardingErrorCode } from "@/types/student-onboarding";

export function createDashboardStateEngine(): IDashboardStateEngine {
  return {
    async generateState(context, plan) {
      try {
        const workflowOutput = plan.workflowOutput;

        if (!workflowOutput) {
          return {
            success: false,
            error: createServiceError(
              OnboardingErrorCode.PLAN_GENERATION_FAILED,
              "Workflow output required for dashboard generation"
            ),
          };
        }

        const profile = context.profile;
        const assessment = context.session.assessment;
        const daysUntilExam = daysBetween(nowIso(), profile.certification.examDate);
        const readinessScore = assessment?.estimatedReadiness ?? 0;
        const targetScore = profile.certification.targetScore;

        const dashboardState: DashboardState = {
          todaysMission: workflowOutput.dailyMission,
          upcomingTasks: buildUpcomingTasks(plan),
          readiness: {
            score: readinessScore,
            targetScore,
            trend: "stable",
            daysUntilExam,
            onTrack: readinessScore >= targetScore * 0.5 || daysUntilExam > 30,
            confidence:
              readinessScore >= 70
                ? "high"
                : readinessScore >= 40
                  ? "moderate"
                  : "low",
          },
          progress: {
            overallMastery: assessment?.knowledgeLevelScore ?? 0,
            domainsCompleted: 0,
            totalDomains: assessment
              ? assessment.weakAreas.length + assessment.strongAreas.length
              : 0,
            studyStreak: 0,
            weeklyStudyMinutes: profile.dailyStudyMinutes * 6,
            weeklyGoalMinutes: profile.dailyStudyMinutes * 6,
          },
          recommendations: buildRecommendations(context, plan),
          generatedAt: nowIso(),
        };

        return success(dashboardState);
      } catch (err) {
        return {
          success: false,
          error: createServiceError(
            OnboardingErrorCode.PLAN_GENERATION_FAILED,
            "Failed to generate dashboard state",
            { cause: String(err) }
          ),
        };
      }
    },
  };
}

function buildUpcomingTasks(plan: LearningPlanBundle): UpcomingTask[] {
  const tasks: UpcomingTask[] = [];

  for (const block of plan.dailyPlan.blocks.slice(0, 5)) {
    tasks.push({
      id: block.id,
      title: block.title,
      type: mapTaskType(block.taskType),
      scheduledAt: block.scheduledAt,
      durationMinutes: block.durationMinutes,
      priority: block.priority,
    });
  }

  for (const review of plan.reviewSchedule.slice(0, 3)) {
    tasks.push({
      id: review.id,
      title: `Review: ${review.topicName}`,
      type: "review",
      scheduledAt: review.nextReviewAt,
      durationMinutes: 20,
      priority: "medium",
    });
  }

  for (const session of plan.aiTutorSessions.slice(0, 2)) {
    tasks.push({
      id: session.id,
      title: `AI Tutor: ${session.topicName}`,
      type: "ai_tutor",
      scheduledAt: session.scheduledAt,
      durationMinutes: session.durationMinutes,
      priority: session.priority,
    });
  }

  return tasks.sort(
    (a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()
  );
}

function mapTaskType(taskType: string): UpcomingTask["type"] {
  const map: Record<string, UpcomingTask["type"]> = {
    read: "study",
    watch: "study",
    practice: "practice",
    review: "review",
    flashcards: "flashcards",
    mock_exam: "mock_exam",
    ai_tutor: "ai_tutor",
    knowledge_review: "review",
    rest: "study",
  };
  return map[taskType] ?? "study";
}

function buildRecommendations(
  context: OnboardingContext,
  plan: LearningPlanBundle
): DashboardRecommendation[] {
  const recommendations: DashboardRecommendation[] = [];
  const assessment = context.session.assessment;

  if (assessment) {
    for (const area of assessment.weakAreas.slice(0, 3)) {
      recommendations.push({
        id: `rec_weak_${area.id}`,
        title: `Focus on ${area.name}`,
        description: `Priority weak area identified during onboarding assessment.`,
        category: "study",
        topicId: area.id,
        priority: "high",
      });
    }
  }

  if (plan.mockExamSchedule.length > 0) {
    const nextMock = plan.mockExamSchedule[0]!;
    recommendations.push({
      id: `rec_mock_${nextMock.id}`,
      title: "Schedule mock exam prep",
      description: `First mock exam scheduled for ${nextMock.scheduledAt.split("T")[0]}.`,
      category: "mock_exam",
      priority: "medium",
    });
  }

  recommendations.push({
    id: "rec_daily_mission",
    title: "Complete today's mission",
    description: plan.dailyPlan.summary || "Start with your daily study blocks.",
    category: "study",
    priority: "critical",
  });

  return recommendations;
}

export const dashboardStateEngine = createDashboardStateEngine();
