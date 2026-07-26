/**
 * Platform Integration Layer — default integration contract implementations.
 * Bridges engines using existing adapters without modifying engine business logic.
 */

import type {
  IAnalyticsBrainContract,
  IAuthDashboardContract,
  IBrainWorkflowContract,
  IContentPublishContract,
  IContentQuestionContract,
  IDashboardAnalyticsContract,
  IDashboardWorkflowContract,
  IProcessingContentContract,
  IQuestionBrainContract,
  IUploadPipelineContract,
  IUploadProcessingContract,
  IWorkflowDashboardContract,
  PlatformContext,
  PlatformDashboardSnapshot,
  PlatformIntegrationContracts,
  PlatformServiceResult,
} from "@/types/platform-integration";
import type { BrainContext, BrainOutput } from "@/types/ai-brain";
import type { ContentImportRequest, ContentPipelineResult, LearningResource } from "@/types/content";
import type { AiProcessingInput, AiProcessingResult } from "@/types/ai-processing-engine";
import type { WorkflowAnalytics, WorkflowContext, WorkflowOutput } from "@/types/learning-workflow";
import type { EnterpriseQuestion } from "@/types/question-engine";
import type { UploadPipelineResult, UploadRequest } from "@/types/upload-center";
import {
  ContentSource,
  ContentType,
  ContentVisibility,
  EducationContext,
  ImportStatus,
} from "@/types/content";
import { aiBrainService } from "@/services/ai-brain";
import { uploadLearningResourceAdapter } from "@/services/ai-processing-engine";
import { contentQuestionAdapter } from "@/services/question-engine";
import {
  aiBrainWorkflowAdapter,
  contentEngineWorkflowAdapter,
} from "@/services/learning-workflow";
import { uploadEngine } from "@/services/upload-center";
import { universalContentEngine } from "@/services/content-engine";
import { buildAnalyticsSnapshot } from "@/services/learning-workflow/models/analytics.model";
import { learningWorkflowService } from "@/services/learning-workflow";
import { nowIso, platformFailure, platformSuccess } from "./utils/platform.utils";
import { PlatformErrorCode } from "@/types/platform-integration";

export function createAuthDashboardContract(): IAuthDashboardContract {
  return {
    async prepareDashboard(context: PlatformContext) {
      const snapshot: PlatformDashboardSnapshot = {
        readinessScore: 0,
        missionCount: 0,
        uploadCount: 0,
        questionCount: 0,
        lastUpdatedAt: nowIso(),
      };
      return platformSuccess(snapshot);
    },
  };
}

export function createDashboardWorkflowContract(): IDashboardWorkflowContract {
  return {
    buildWorkflowContext(context, dashboard) {
      return learningWorkflowService.buildContext({
        userId: context.userId,
        certificationId: context.certificationId ?? "",
        examDate: context.examDate ?? new Date().toISOString(),
        targetScore: context.targetScore ?? 80,
        currentReadiness: dashboard.readinessScore,
        studyTimePerDayMinutes: 60,
        studentProfile: {
          id: context.userId,
          name: context.auth.userId,
          email: "",
          targetCertificationId: context.certificationId ?? "",
          targetCertificationName: context.certification?.name ?? context.certificationId ?? "",
          targetExamDate: context.examDate ?? new Date().toISOString(),
          dailyAvailableMinutes: 60,
          preferredLanguage: context.language,
          educationLevel: "professional",
          learningStyle: "mixed",
          currentLevel: "intermediate",
          timezone: "UTC",
          memberSince: nowIso(),
          weeklyGoalHours: 10,
        },
        certificationMetadata: context.certification ?? {
          id: context.certificationId ?? "",
          slug: context.certificationId ?? "",
          name: context.certificationId ?? "",
          shortName: context.certificationId ?? "",
          description: "",
        },
      });
    },
  };
}

export function createUploadProcessingContract(): IUploadProcessingContract {
  return {
    toProcessingInput(resource, parsedDocument) {
      return uploadLearningResourceAdapter.fromUploadLearningResource(
        resource,
        parsedDocument
      );
    },
  };
}

export function createProcessingContentContract(): IProcessingContentContract {
  return {
    toContentImportRequest(context, processingResult) {
      const title =
        processingResult.learningResource.descriptor?.title ?? "Imported content";

      return {
        source: ContentSource.TEXT,
        payload: title,
        filename: `${processingResult.resourceId}.txt`,
        visibility: ContentVisibility.PRIVATE,
        programId: context.certificationId ?? "",
        programName: context.certification?.name ?? context.certificationId ?? "",
        language: context.language,
        educationContext: EducationContext.CERTIFICATION,
        authorId: context.userId,
        organizationId: context.auth.organizationId,
        customFields: {
          processingId: processingResult.processingId,
          resourceId: processingResult.resourceId,
        },
      };
    },
  };
}

export function createContentQuestionContract(): IContentQuestionContract {
  return {
    async importQuestionsFromResource(context, resource) {
      const questions: EnterpriseQuestion[] = [];
      const programId = context.certificationId ?? "";
      const programName = context.certification?.name ?? programId;

      if (resource.payload.type === ContentType.QUESTION) {
        questions.push(
          contentQuestionAdapter.fromContentQuestion({
            contentQuestion: resource.payload.data,
            programId,
            programName,
            language: context.language,
          })
        );
      }

      return platformSuccess(questions);
    },
  };
}

export function createQuestionBrainContract(): IQuestionBrainContract {
  return {
    buildBrainContext(context, workflowContext) {
      return aiBrainWorkflowAdapter.toBrainContext(workflowContext);
    },

    applyBrainOutput(brainOutput, workflowContext) {
      const patch = aiBrainWorkflowAdapter.buildContextFromBrain(
        aiBrainWorkflowAdapter.toBrainContext(workflowContext),
        brainOutput
      );
      return { ...workflowContext, ...patch };
    },
  };
}

export function createBrainWorkflowContract(): IBrainWorkflowContract {
  return {
    mergeBrainIntoWorkflow(brainOutput, workflowContext) {
      const patch = aiBrainWorkflowAdapter.buildContextFromBrain(
        aiBrainWorkflowAdapter.toBrainContext(workflowContext),
        brainOutput
      );
      return { ...workflowContext, ...patch };
    },
  };
}

export function createWorkflowDashboardContract(): IWorkflowDashboardContract {
  return {
    buildDashboardSnapshot(workflowOutput, previous) {
      return {
        readinessScore:
          workflowOutput.readinessForecast?.currentReadiness ??
          previous?.readinessScore ??
          0,
        missionCount: workflowOutput.dailyMission?.tasks.length ?? 0,
        uploadCount: previous?.uploadCount ?? 0,
        questionCount: previous?.questionCount ?? 0,
        lastUpdatedAt: nowIso(),
      };
    },
  };
}

export function createDashboardAnalyticsContract(): IDashboardAnalyticsContract {
  return {
    async extractAnalytics(context, dashboard, workflowOutput) {
      const workflowContext = createDashboardWorkflowContract().buildWorkflowContext(
        context,
        dashboard
      );
      const analytics = await buildAnalyticsSnapshot(workflowContext);
      return platformSuccess(analytics);
    },
  };
}

export function createAnalyticsBrainContract(): IAnalyticsBrainContract {
  return {
    enrichBrainContext(brainContext, analytics) {
      const masterySignal =
        analytics.knowledgeGrowth.topicsMastered /
        Math.max(analytics.knowledgeGrowth.topicsStarted, 1);

      return {
        ...brainContext,
        progress: {
          ...brainContext.progress,
          overallAccuracy: Math.round(
            brainContext.progress.overallAccuracy * 0.7 + masterySignal * 100 * 0.3
          ),
        },
      };
    },
  };
}

export function createUploadPipelineContract(): IUploadPipelineContract {
  return {
    async uploadAndProcess(context, request) {
      const enrichedRequest: UploadRequest = {
        ...request,
        programId: request.programId || context.certificationId || "",
        programName:
          request.programName ||
          context.certification?.name ||
          context.certificationId ||
          "",
        uploaderId: request.uploaderId || context.userId,
        language: request.language ?? context.language,
      };

      const result = await uploadEngine.uploadAndProcess(enrichedRequest);
      if (!result.success) {
        return platformFailure({
          code: PlatformErrorCode.INTEGRATION_FAILED,
          message: result.error.message,
          details: { code: result.error.code },
        });
      }
      return platformSuccess(result.data);
    },
  };
}

export function createContentPublishContract(): IContentPublishContract {
  return {
    async publishFromProcessing(context, processingResult) {
      const importRequest = createProcessingContentContract().toContentImportRequest(
        context,
        processingResult
      );
      const result = await universalContentEngine.processImport(importRequest);
      if (result.status !== ImportStatus.COMPLETED) {
        return platformFailure({
          code: PlatformErrorCode.INTEGRATION_FAILED,
          message: "Content publish pipeline failed",
          details: { status: result.status, stages: result.stages },
        });
      }
      return platformSuccess(result);
    },
  };
}

export function createPlatformIntegrationContracts(): PlatformIntegrationContracts & {
  contentPublish: IContentPublishContract;
} {
  return {
    authDashboard: createAuthDashboardContract(),
    dashboardWorkflow: createDashboardWorkflowContract(),
    uploadProcessing: createUploadProcessingContract(),
    processingContent: createProcessingContentContract(),
    contentQuestion: createContentQuestionContract(),
    questionBrain: createQuestionBrainContract(),
    brainWorkflow: createBrainWorkflowContract(),
    workflowDashboard: createWorkflowDashboardContract(),
    dashboardAnalytics: createDashboardAnalyticsContract(),
    analyticsBrain: createAnalyticsBrainContract(),
    uploadPipeline: createUploadPipelineContract(),
    contentPublish: createContentPublishContract(),
  };
}

export const platformIntegrationContracts = createPlatformIntegrationContracts();

/** Re-export for orchestrator convenience. */
export function analyzeBrain(context: BrainContext): BrainOutput {
  return aiBrainService.analyze(context);
}

export function mergeResourcesIntoWorkflow(
  resources: LearningResource[]
): Partial<WorkflowContext> {
  return {
    learningResources: contentEngineWorkflowAdapter.fromLearningResources(resources),
  };
}

export type { UploadPipelineResult, AiProcessingResult, ContentPipelineResult };
