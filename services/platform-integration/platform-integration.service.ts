/**
 * Platform Integration Layer — main integration service facade.
 * Single entry point for platform orchestration across all engines.
 */

import type {
  IPlatformIntegrationService,
  PlatformContext,
  PlatformIntegrationDependencies,
  PlatformRouteId,
  PlatformServiceResult,
} from "@/types/platform-integration";
import {
  PlatformEventType,
  PlatformLifecyclePhase as Phase,
  PlatformRouteId as RouteId,
} from "@/types/platform-integration";
import { dependencyResolver } from "./dependency-resolver";
import { createEngineRegistry, engineRegistry } from "./engine-registry";
import { createPlatformEventBus, platformEventBus } from "./event-bus";
import {
  createPlatformIntegrationContracts,
  platformIntegrationContracts,
} from "./integration-contracts";
import { createLifecycleManager, lifecycleManager } from "./lifecycle-manager";
import {
  createPlatformContextManager,
  platformContextManager,
} from "./platform-context.manager";
import { createPlatformRouter, platformRouter } from "./platform-router";
import {
  createPlatformStateManager,
  platformStateManager,
} from "./platform-state.manager";
import { createWorkflowOrchestrator, workflowOrchestrator } from "./workflow-orchestrator";
import { nowIso, platformFailure, platformSuccess } from "./utils/platform.utils";

function registerDefaultRoutes(
  service: Pick<
    IPlatformIntegrationService,
    "orchestrator" | "router" | "stateManager" | "contextManager" | "contracts"
  >
): void {
  service.router.register(RouteId.AUTH_TO_DASHBOARD, async (event, context, state) => {
    if (event.type === PlatformEventType.USER_CREATED) {
      await service.orchestrator.onUserCreated(event.sessionId, event.userId);
    }
  });

  service.router.register(RouteId.DASHBOARD_TO_WORKFLOW, async (event, context) => {
    if (
      event.type === PlatformEventType.PROGRAM_SELECTED &&
      event.payload.certificationId
    ) {
      await service.orchestrator.onProgramSelected(
        event.sessionId,
        event.payload.certificationId,
        event.payload.programName
      );
    }
  });

  service.router.register(RouteId.UPLOAD_TO_PROCESSING, async (event) => {
    if (event.type === PlatformEventType.UPLOAD_COMPLETED) {
      await service.orchestrator.onUploadCompleted(
        event.sessionId,
        event.payload.uploadId,
        event.payload.pipelineResult
      );
    }
  });

  service.router.register(RouteId.WORKFLOW_TO_DASHBOARD, async (event, context, state) => {
    if (event.type === PlatformEventType.WORKFLOW_UPDATED) {
      await service.stateManager.update(event.sessionId, {
        dashboard: state.dashboard,
        lastEventAt: nowIso(),
      });
    }
  });

  service.router.register(RouteId.DASHBOARD_TO_ANALYTICS, async (event) => {
    if (
      event.type === PlatformEventType.WORKFLOW_UPDATED ||
      event.type === PlatformEventType.EXAM_COMPLETED
    ) {
      await service.orchestrator.syncAnalytics(event.sessionId);
    }
  });
}

export function createPlatformIntegrationService(
  deps: PlatformIntegrationDependencies = {}
): IPlatformIntegrationService {
  const registry = deps.registry ?? engineRegistry;
  const eventBus = deps.eventBus ?? platformEventBus;
  const resolver = deps.dependencyResolver ?? dependencyResolver;
  const contextManager = deps.contextManager ?? platformContextManager;
  const stateManager = deps.stateManager ?? platformStateManager;
  const router = deps.router ?? platformRouter;
  const lifecycle = deps.lifecycle ?? lifecycleManager;
  const contracts = deps.contracts ?? platformIntegrationContracts;
  const orchestrator =
    deps.orchestrator ??
    createWorkflowOrchestrator({
      eventBus,
      contextManager,
      stateManager,
      registry,
      contracts,
    });

  const service: IPlatformIntegrationService = {
    eventBus,
    registry,
    dependencyResolver: resolver,
    contextManager,
    stateManager,
    router,
    lifecycle,
    orchestrator,
    contracts,

    async initialize() {
      const initResult = await lifecycle.initialize();
      if (!initResult.success) return initResult;

      registerDefaultRoutes(service);
      return platformSuccess(undefined);
    },

    async shutdown() {
      eventBus.clear();
      return lifecycle.shutdown();
    },

    startSession(userId, auth) {
      const context = contextManager.create(userId, auth);
      stateManager.create(context.sessionId);
      stateManager.setPhase(context.sessionId, Phase.AUTHENTICATED);
      return platformSuccess({ sessionId: context.sessionId, context });
    },

    endSession(sessionId) {
      contextManager.delete(sessionId);
      stateManager.delete(sessionId);
    },

    getSession(sessionId) {
      const contextResult = contextManager.get(sessionId);
      if (!contextResult.success) return contextResult;

      const stateResult = stateManager.get(sessionId);
      if (!stateResult.success) return stateResult;

      return platformSuccess({
        context: contextResult.data,
        state: stateResult.data,
      });
    },
  };

  return service;
}

/** Default singleton platform integration service. */
export const platformIntegrationService = createPlatformIntegrationService();

/** Route platform events through the integration router. */
export async function routePlatformEvent(
  event: import("@/types/platform-integration").PlatformEvent
): Promise<PlatformServiceResult<void>> {
  return platformIntegrationService.router.route(event);
}

export type { PlatformContext, PlatformRouteId };
