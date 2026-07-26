/**
 * Platform Integration Layer — cross-engine integration contracts.
 * Orchestration bridges engines through typed contracts without modifying engine code.
 */

import type { BrainContext, BrainOutput } from "@/types/ai-brain";
import type { ContentImportRequest, ContentPipelineResult, LearningResource } from "@/types/content";
import type { AiProcessingInput, AiProcessingResult } from "@/types/ai-processing-engine";
import type { WorkflowContext, WorkflowOutput } from "@/types/learning-workflow";
import type { EnterpriseQuestion } from "@/types/question-engine";
import type { UploadLearningResource, UploadPipelineResult, UploadRequest } from "@/types/upload-center";
import type { PlatformContext } from "./context";
import type { PlatformDashboardSnapshot } from "./state";
import type { PlatformServiceResult } from "./result";

/** Authentication → Dashboard */
export interface IAuthDashboardContract {
  prepareDashboard(context: PlatformContext): Promise<PlatformServiceResult<PlatformDashboardSnapshot>>;
}

/** Dashboard → Learning Workflow */
export interface IDashboardWorkflowContract {
  buildWorkflowContext(
    context: PlatformContext,
    dashboard: PlatformDashboardSnapshot
  ): WorkflowContext;
}

/** Upload Center → AI Processing */
export interface IUploadProcessingContract {
  /** Maps Upload Center output to AI Processing input. */
  toProcessingInput(
    resource: UploadLearningResource,
    parsedDocument?: import("@/types/upload-center").ParsedUploadDocument
  ): AiProcessingInput;
}

/** AI Processing → Content Engine */
export interface IProcessingContentContract {
  toContentImportRequest(
    context: PlatformContext,
    processingResult: AiProcessingResult
  ): ContentImportRequest;
}

/** Content Engine → Question Engine */
export interface IContentQuestionContract {
  importQuestionsFromResource(
    context: PlatformContext,
    resource: LearningResource
  ): Promise<PlatformServiceResult<EnterpriseQuestion[]>>;
}

/** Question Engine → AI Brain */
export interface IQuestionBrainContract {
  buildBrainContext(
    context: PlatformContext,
    workflowContext: WorkflowContext
  ): BrainContext;
  applyBrainOutput(
    brainOutput: BrainOutput,
    workflowContext: WorkflowContext
  ): WorkflowContext;
}

/** AI Brain → Learning Workflow */
export interface IBrainWorkflowContract {
  mergeBrainIntoWorkflow(
    brainOutput: BrainOutput,
    workflowContext: WorkflowContext
  ): WorkflowContext;
}

/** Learning Workflow → Dashboard */
export interface IWorkflowDashboardContract {
  buildDashboardSnapshot(
    workflowOutput: WorkflowOutput,
    previous?: PlatformDashboardSnapshot
  ): PlatformDashboardSnapshot;
}

/** Dashboard → Analytics */
export interface IDashboardAnalyticsContract {
  extractAnalytics(
    context: PlatformContext,
    dashboard: PlatformDashboardSnapshot,
    workflowOutput?: WorkflowOutput
  ): Promise<PlatformServiceResult<import("@/types/learning-workflow").WorkflowAnalytics>>;
}

/** Analytics → AI Brain */
export interface IAnalyticsBrainContract {
  enrichBrainContext(
    brainContext: BrainContext,
    analytics: import("@/types/learning-workflow").WorkflowAnalytics
  ): BrainContext;
}

/** Upload pipeline orchestration contract. */
export interface IUploadPipelineContract {
  uploadAndProcess(
    context: PlatformContext,
    request: UploadRequest
  ): Promise<PlatformServiceResult<UploadPipelineResult>>;
}

/** Full integration contract bundle. */
export type PlatformIntegrationContracts = {
  authDashboard: IAuthDashboardContract;
  dashboardWorkflow: IDashboardWorkflowContract;
  uploadProcessing: IUploadProcessingContract;
  processingContent: IProcessingContentContract;
  contentQuestion: IContentQuestionContract;
  questionBrain: IQuestionBrainContract;
  brainWorkflow: IBrainWorkflowContract;
  workflowDashboard: IWorkflowDashboardContract;
  dashboardAnalytics: IDashboardAnalyticsContract;
  analyticsBrain: IAnalyticsBrainContract;
  uploadPipeline: IUploadPipelineContract;
};

/** Content publish orchestration contract. */
export interface IContentPublishContract {
  publishFromProcessing(
    context: PlatformContext,
    processingResult: AiProcessingResult
  ): Promise<PlatformServiceResult<ContentPipelineResult>>;
}
