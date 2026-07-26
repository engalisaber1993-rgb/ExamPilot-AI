import "server-only";

/**
 * Enterprise Live Dashboard — server platform adapters.
 * Uses Prisma-backed services for workflow orchestration and uploads.
 */

import { aiBrainService, buildLegacyBrainContext } from "@/services/ai-brain";
import { cfmService } from "@/services/certifications/cfm";
import { createLearningWorkflowService } from "@/services/learning-workflow/learning-workflow.service";
import { createUploadService } from "@/services/upload-center/upload.service";
import {
  prismaUploadStorage,
  prismaUploadStore,
  prismaWorkflowStore,
} from "@/lib/repositories/default-stores";
import type { DashboardContext } from "@/types/dashboard/state";
import type { PlatformContext } from "@/types/platform-integration";
import type { DashboardPlatformData } from "./platform.adapter.types";

const learningWorkflowService = createLearningWorkflowService({
  store: prismaWorkflowStore,
});

const uploadService = createUploadService(prismaUploadStore, prismaUploadStorage);

export async function fetchPlatformData(
  context: DashboardContext
): Promise<DashboardPlatformData> {
  const brainContext = buildLegacyBrainContext();
  const brainOutput = aiBrainService.analyze(brainContext);

  const profile = cfmService.getUserProfile();
  const stats = cfmService.getDashboardStats();

  const workflowContext = learningWorkflowService.buildContext({
    userId: context.userId,
    certificationId: context.certificationId,
    examDate: context.examDate ?? profile.examDate,
    targetScore: context.targetScore ?? 80,
    currentReadiness: stats.readinessScore,
    studyTimePerDayMinutes: 90,
    studentProfile: {
      id: context.userId,
      name: profile.name,
      email: profile.email,
      targetCertificationId: context.certificationId,
      targetCertificationName: profile.certification,
      targetExamDate: profile.examDate,
      dailyAvailableMinutes: 90,
      preferredLanguage: context.language,
      educationLevel: "professional",
      learningStyle: "mixed",
      currentLevel: "intermediate",
      timezone: "UTC",
      memberSince: profile.memberSince,
      weeklyGoalHours: stats.weeklyGoalHours,
    },
    certificationMetadata: {
      id: context.certificationId,
      slug: context.certificationId,
      name: profile.certification,
      shortName: profile.certification,
      description: "",
    },
    weakAreas: cfmService.getWeakTopics().map((topic) => ({
      topicId: topic.id,
      topicName: topic.name,
      domainId: topic.domain,
      masteryLevel: topic.mastery,
      attemptsCount: topic.questionsAnswered,
      accuracy: topic.mastery,
    })),
    strongAreas: cfmService.getStrongTopics().map((topic) => ({
      topicId: topic.id,
      topicName: topic.name,
      domainId: topic.domain,
      masteryLevel: topic.mastery,
      attemptsCount: topic.questionsAnswered,
      accuracy: topic.mastery,
    })),
  });

  const orchestrateResult = await learningWorkflowService.orchestrate(workflowContext);
  const workflowOutput = orchestrateResult.success ? orchestrateResult.data : null;

  return { brainContext, brainOutput, workflowContext, workflowOutput };
}

export function buildPlatformContext(context: DashboardContext): PlatformContext {
  const profile = cfmService.getUserProfile();
  return {
    sessionId: `dash-${context.userId}`,
    userId: context.userId,
    certificationId: context.certificationId,
    examDate: context.examDate ?? profile.examDate,
    targetScore: context.targetScore ?? 80,
    language: context.language,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    auth: {
      userId: context.userId,
      organizationId: "org-default",
      roles: ["student"],
      permissions: [],
      language: context.language,
    },
    certification: {
      id: context.certificationId,
      slug: context.certificationId,
      name: profile.certification,
      shortName: profile.certification,
      description: "",
    },
  };
}

export async function fetchUploadList(userId: string) {
  const result = await uploadService.list({ uploaderId: userId, limit: 5 });
  return result.success ? result.data.items : [];
}
