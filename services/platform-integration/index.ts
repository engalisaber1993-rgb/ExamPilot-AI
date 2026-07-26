/**
 * Platform Integration Layer — module barrel export.
 */

export {
  platformIntegrationService,
  createPlatformIntegrationService,
  routePlatformEvent,
} from "./platform-integration.service";

export {
  platformEventBus,
  createPlatformEventBus,
} from "./event-bus";

export {
  engineRegistry,
  createEngineRegistry,
} from "./engine-registry";

export {
  dependencyResolver,
  createDependencyResolver,
} from "./dependency-resolver";

export {
  platformContextManager,
  createPlatformContextManager,
} from "./platform-context.manager";

export {
  platformStateManager,
  createPlatformStateManager,
} from "./platform-state.manager";

export {
  platformRouter,
  createPlatformRouter,
  type PlatformRouterDependencies,
} from "./platform-router";

export {
  lifecycleManager,
  createLifecycleManager,
  createLifecycleManagerWithRegistry,
  type LifecycleManagerDependencies,
} from "./lifecycle-manager";

export {
  workflowOrchestrator,
  createWorkflowOrchestrator,
  type WorkflowOrchestratorDependencies,
} from "./workflow-orchestrator";

export {
  platformIntegrationContracts,
  createPlatformIntegrationContracts,
  createAuthDashboardContract,
  createDashboardWorkflowContract,
  createUploadProcessingContract,
  createProcessingContentContract,
  createContentQuestionContract,
  createQuestionBrainContract,
  createBrainWorkflowContract,
  createWorkflowDashboardContract,
  createDashboardAnalyticsContract,
  createAnalyticsBrainContract,
  createUploadPipelineContract,
  createContentPublishContract,
  analyzeBrain,
  mergeResourcesIntoWorkflow,
} from "./integration-contracts";

export {
  createPlatformError,
  platformSuccess,
  platformFailure,
  generateEventId,
  generateSessionId,
  nowIso,
  PlatformErrorCode,
} from "./utils/platform.utils";

export type { PlatformContext, PlatformRouteId } from "./platform-integration.service";

export type { PlatformIntegrationDependencies } from "@/types/platform-integration";
