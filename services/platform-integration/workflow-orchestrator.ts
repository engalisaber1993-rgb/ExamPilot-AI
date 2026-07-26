/**
 * Platform Integration Layer — workflow orchestrator.
 * Coordinates the student journey across engines via integration contracts and events.
 */

import type {
  IEngineRegistry,
  IPlatformContextManager,
  IPlatformEventBus,
  IPlatformStateManager,
  PlatformContext,
  PlatformIntegrationContracts,
  PlatformServiceResult,
  PlatformState,
  IWorkflowOrchestrator,
} from "@/types/platform-integration";
import {
  PlatformEngineId,
  PlatformErrorCode,
  PlatformEventType,
  PlatformLifecyclePhase as Phase,
} from "@/types/platform-integration";
import type { AiProcessingResult } from "@/types/ai-processing-engine";
import type { UploadPipelineResult } from "@/types/upload-center";
import { ContentType } from "@/types/content";
import {
  analyzeBrain,
  createPlatformIntegrationContracts,
} from "./integration-contracts";
import { engineRegistry } from "./engine-registry";
import { platformContextManager } from "./platform-context.manager";
import { platformEventBus } from "./event-bus";
import { platformStateManager } from "./platform-state.manager";
import {
  generateEventId,
  nowIso,
  platformFailure,
  platformSuccess,
} from "./utils/platform.utils";

export type WorkflowOrchestratorDependencies = {
  eventBus?: IPlatformEventBus;
  contextManager?: IPlatformContextManager;
  stateManager?: IPlatformStateManager;
  registry?: IEngineRegistry;
  contracts?: PlatformIntegrationContracts & {
    contentPublish: import("@/types/platform-integration").IContentPublishContract;
  };
};

export function createWorkflowOrchestrator(
  deps: WorkflowOrchestratorDependencies = {}
): IWorkflowOrchestrator {
  const eventBus = deps.eventBus ?? platformEventBus;
  const contextManager = deps.contextManager ?? platformContextManager;
  const stateManager = deps.stateManager ?? platformStateManager;
  const registry = deps.registry ?? engineRegistry;
  const contracts = deps.contracts ?? createPlatformIntegrationContracts();

  async function requireSession(
    sessionId: string
  ): Promise<
    | { context: PlatformContext; state: PlatformState }
    | PlatformServiceResult<never>
  > {
    const contextResult = contextManager.get(sessionId);
    if (!contextResult.success) return contextResult;

    const stateResult = stateManager.get(sessionId);
    if (!stateResult.success) return stateResult;

    return {
      context: contextResult.data,
      state: stateResult.data,
    };
  }

  return {
    async onUserCreated(sessionId, userId) {
      const session = await requireSession(sessionId);
      if ("success" in session) return session;

      const dashboardResult = await contracts.authDashboard.prepareDashboard(
        session.context
      );
      if (!dashboardResult.success) return dashboardResult;

      stateManager.update(sessionId, {
        phase: Phase.DASHBOARD_READY,
        dashboard: dashboardResult.data,
        lastEventType: PlatformEventType.USER_CREATED,
        lastEventAt: nowIso(),
      });

      await eventBus.publishTyped(PlatformEventType.USER_CREATED, {
        eventId: generateEventId(),
        sessionId,
        userId,
        occurredAt: nowIso(),
        payload: { userId },
      });

      return platformSuccess(undefined);
    },

    async onProgramSelected(sessionId, certificationId, programName) {
      const session = await requireSession(sessionId);
      if ("success" in session) return session;

      contextManager.update(sessionId, { certificationId });
      stateManager.setPhase(sessionId, Phase.PROGRAM_SELECTED);

      await eventBus.publishTyped(PlatformEventType.PROGRAM_SELECTED, {
        eventId: generateEventId(),
        sessionId,
        userId: session.context.userId,
        certificationId,
        occurredAt: nowIso(),
        payload: { certificationId, programName },
      });

      let dashboard = session.state.dashboard;
      if (!dashboard) {
        const dashboardResult = await contracts.authDashboard.prepareDashboard(
          session.context
        );
        if (!dashboardResult.success) return dashboardResult;
        dashboard = dashboardResult.data;
      }

      const workflowContext = contracts.dashboardWorkflow.buildWorkflowContext(
        { ...session.context, certificationId },
        dashboard
      );

      const workflowEngine = registry.get(PlatformEngineId.LEARNING_WORKFLOW);
      const workflowResult = await workflowEngine.orchestrate(workflowContext);
      if (!workflowResult.success) {
        return platformFailure({
          code: PlatformErrorCode.INTEGRATION_FAILED,
          message: workflowResult.error.message,
          details: { code: workflowResult.error.code },
        });
      }

      const updatedDashboard = contracts.workflowDashboard.buildDashboardSnapshot(
        workflowResult.data,
        dashboard
      );

      stateManager.update(sessionId, {
        phase: Phase.WORKFLOW_ACTIVE,
        workflowOutput: workflowResult.data,
        dashboard: updatedDashboard,
        readinessScore: updatedDashboard.readinessScore,
        lastEventType: PlatformEventType.WORKFLOW_UPDATED,
        lastEventAt: nowIso(),
      });

      await eventBus.publishTyped(PlatformEventType.WORKFLOW_UPDATED, {
        eventId: generateEventId(),
        sessionId,
        userId: session.context.userId,
        certificationId,
        occurredAt: nowIso(),
        payload: { workflowOutput: workflowResult.data },
      });

      return platformSuccess(undefined);
    },

    async onUploadCompleted(sessionId, uploadId, pipelineResult) {
      const session = await requireSession(sessionId);
      if ("success" in session) return session;

      stateManager.update(sessionId, {
        phase: Phase.UPLOADING,
        uploadIds: [...new Set([...session.state.uploadIds, uploadId])],
        lastEventType: PlatformEventType.UPLOAD_COMPLETED,
        lastEventAt: nowIso(),
      });

      await eventBus.publishTyped(PlatformEventType.UPLOAD_COMPLETED, {
        eventId: generateEventId(),
        sessionId,
        userId: session.context.userId,
        certificationId: session.context.certificationId,
        occurredAt: nowIso(),
        payload: {
          uploadId,
          resource: pipelineResult?.learningResource,
          pipelineResult,
        },
      });

      if (!pipelineResult?.learningResource) {
        return platformSuccess(undefined);
      }

      const processingEngine = registry.get(PlatformEngineId.AI_PROCESSING);
      const processingInput = contracts.uploadProcessing.toProcessingInput(
        pipelineResult.learningResource
      );

      stateManager.setPhase(sessionId, Phase.PROCESSING);
      const processingResult = await processingEngine.process(processingInput);
      if (!processingResult.success) {
        return platformFailure({
          code: PlatformErrorCode.INTEGRATION_FAILED,
          message: processingResult.error.message,
          details: { code: processingResult.error.code },
        });
      }

      return this.onProcessingCompleted(
        sessionId,
        processingResult.data.processingId,
        processingResult.data.resourceId,
        processingResult.data
      );
    },

    async onProcessingCompleted(sessionId, processingId, resourceId, result) {
      const session = await requireSession(sessionId);
      if ("success" in session) return session;

      stateManager.update(sessionId, {
        processingIds: [...new Set([...session.state.processingIds, processingId])],
        lastEventType: PlatformEventType.PROCESSING_COMPLETED,
        lastEventAt: nowIso(),
      });

      await eventBus.publishTyped(PlatformEventType.PROCESSING_COMPLETED, {
        eventId: generateEventId(),
        sessionId,
        userId: session.context.userId,
        certificationId: session.context.certificationId,
        occurredAt: nowIso(),
        payload: { processingId, resourceId, result },
      });

      if (!result) {
        return platformSuccess(undefined);
      }

      const publishResult = await contracts.contentPublish.publishFromProcessing(
        session.context,
        result
      );
      if (!publishResult.success) return publishResult;

      const publishedIds = publishResult.data.publishedResourceIds;
      stateManager.update(sessionId, {
        phase: Phase.CONTENT_READY,
        publishedResourceIds: [
          ...new Set([...session.state.publishedResourceIds, ...publishedIds]),
        ],
      });

      await eventBus.publishTyped(PlatformEventType.CONTENT_PUBLISHED, {
        eventId: generateEventId(),
        sessionId,
        userId: session.context.userId,
        certificationId: session.context.certificationId,
        occurredAt: nowIso(),
        payload: {
          resourceId: publishedIds[0] ?? resourceId,
        },
      });

      const resources = publishResult.data.transformed?.resources ?? [];
      const allQuestions = [];

      for (const resource of resources) {
        const importResult = await contracts.contentQuestion.importQuestionsFromResource(
          session.context,
          resource
        );
        if (importResult.success) {
          allQuestions.push(...importResult.data);
        }
      }

      if (allQuestions.length > 0) {
        const questionIds = allQuestions.map((q) => q.id);
        stateManager.update(sessionId, {
          phase: Phase.QUESTIONS_READY,
          questionIds: [...new Set([...session.state.questionIds, ...questionIds])],
        });

        await eventBus.publishTyped(PlatformEventType.QUESTIONS_GENERATED, {
          eventId: generateEventId(),
          sessionId,
          userId: session.context.userId,
          certificationId: session.context.certificationId,
          occurredAt: nowIso(),
          payload: {
            questionIds,
            count: allQuestions.length,
            questions: allQuestions,
          },
        });
      }

      const flashcardCount = resources.filter(
        (r) => r.payload.type === ContentType.FLASHCARD
      ).length;

      if (flashcardCount > 0) {
        stateManager.update(sessionId, {
          flashcardCount: session.state.flashcardCount + flashcardCount,
        });

        await eventBus.publishTyped(PlatformEventType.FLASHCARDS_GENERATED, {
          eventId: generateEventId(),
          sessionId,
          userId: session.context.userId,
          certificationId: session.context.certificationId,
          occurredAt: nowIso(),
          payload: { resourceId, count: flashcardCount },
        });
      }

      return this.refreshDashboard(sessionId).then((refreshResult) => {
        if (!refreshResult.success) return refreshResult;
        return platformSuccess(undefined);
      });
    },

    async refreshDashboard(sessionId) {
      const session = await requireSession(sessionId);
      if ("success" in session) return session;

      let dashboard = session.state.dashboard;
      if (!dashboard) {
        const dashboardResult = await contracts.authDashboard.prepareDashboard(
          session.context
        );
        if (!dashboardResult.success) return dashboardResult;
        dashboard = dashboardResult.data;
      }

      const workflowContext = contracts.dashboardWorkflow.buildWorkflowContext(
        session.context,
        dashboard
      );

      const brainContext = contracts.questionBrain.buildBrainContext(
        session.context,
        workflowContext
      );
      const brainOutput = analyzeBrain(brainContext);

      const mergedContext = contracts.brainWorkflow.mergeBrainIntoWorkflow(
        brainOutput,
        workflowContext
      );

      const workflowEngine = registry.get(PlatformEngineId.LEARNING_WORKFLOW);
      const workflowResult = await workflowEngine.orchestrate(mergedContext);
      if (!workflowResult.success) {
        return platformFailure({
          code: PlatformErrorCode.INTEGRATION_FAILED,
          message: workflowResult.error.message,
        });
      }

      const updatedDashboard = contracts.workflowDashboard.buildDashboardSnapshot(
        workflowResult.data,
        dashboard
      );

      const previousReadiness = session.state.readinessScore;
      const currentReadiness = updatedDashboard.readinessScore;

      const stateResult = stateManager.update(sessionId, {
        phase: Phase.DASHBOARD_READY,
        workflowOutput: workflowResult.data,
        brainOutput,
        dashboard: updatedDashboard,
        readinessScore: currentReadiness,
        lastEventType: PlatformEventType.WORKFLOW_UPDATED,
        lastEventAt: nowIso(),
      });

      if (currentReadiness !== previousReadiness) {
        await eventBus.publishTyped(PlatformEventType.READINESS_CHANGED, {
          eventId: generateEventId(),
          sessionId,
          userId: session.context.userId,
          certificationId: session.context.certificationId,
          occurredAt: nowIso(),
          payload: {
            previousScore: previousReadiness,
            currentScore: currentReadiness,
            brainOutput,
          },
        });
      }

      await eventBus.publishTyped(PlatformEventType.WORKFLOW_UPDATED, {
        eventId: generateEventId(),
        sessionId,
        userId: session.context.userId,
        certificationId: session.context.certificationId,
        occurredAt: nowIso(),
        payload: { workflowOutput: workflowResult.data },
      });

      return stateResult;
    },

    async syncAnalytics(sessionId) {
      const session = await requireSession(sessionId);
      if ("success" in session) return session;

      const dashboard = session.state.dashboard;
      if (!dashboard) {
        return platformFailure({
          code: PlatformErrorCode.INTEGRATION_FAILED,
          message: "Dashboard must be initialized before analytics sync",
        });
      }

      const analyticsResult = await contracts.dashboardAnalytics.extractAnalytics(
        session.context,
        dashboard,
        session.state.workflowOutput
      );
      if (!analyticsResult.success) return analyticsResult;

      stateManager.update(sessionId, {
        analytics: analyticsResult.data,
        phase: Phase.ANALYTICS_SYNCED,
      });

      const workflowContext = contracts.dashboardWorkflow.buildWorkflowContext(
        session.context,
        dashboard
      );
      const brainContext = contracts.questionBrain.buildBrainContext(
        session.context,
        workflowContext
      );
      const enrichedContext = contracts.analyticsBrain.enrichBrainContext(
        brainContext,
        analyticsResult.data
      );
      const brainOutput = analyzeBrain(enrichedContext);

      stateManager.update(sessionId, { brainOutput });

      await eventBus.publishTyped(PlatformEventType.READINESS_CHANGED, {
        eventId: generateEventId(),
        sessionId,
        userId: session.context.userId,
        certificationId: session.context.certificationId,
        occurredAt: nowIso(),
        payload: {
          previousScore: session.state.readinessScore,
          currentScore: brainOutput.readiness.readinessScore,
          brainOutput,
        },
      });

      return platformSuccess(undefined);
    },
  };
}

export const workflowOrchestrator = createWorkflowOrchestrator();

export type { UploadPipelineResult, AiProcessingResult };
