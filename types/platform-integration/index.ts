/**
 * Platform Integration Layer — type barrel.
 */

export {
  PlatformEngineId,
  PlatformEventType,
  PlatformRouteId,
  PlatformLifecyclePhase,
  PlatformErrorCode,
} from "./enums";

export type {
  PlatformServiceError,
  PlatformServiceResult,
} from "./result";

export type {
  PlatformEventBase,
  UserCreatedEvent,
  ProgramSelectedEvent,
  UploadCompletedEvent,
  ProcessingCompletedEvent,
  ContentPublishedEvent,
  QuestionsGeneratedEvent,
  FlashcardsGeneratedEvent,
  MockExamGeneratedEvent,
  WorkflowUpdatedEvent,
  ReadinessChangedEvent,
  MissionCompletedEvent,
  ExamCompletedEvent,
  SubscriptionChangedEvent,
  PaymentCompletedEvent,
  PlatformEvent,
  PlatformEventPayloadMap,
  PlatformEventHandler,
} from "./events";

export type { PlatformContext, PlatformContextPatch } from "./context";

export type {
  PlatformState,
  PlatformStatePatch,
  PlatformDashboardSnapshot,
} from "./state";

export type {
  IAuthDashboardContract,
  IDashboardWorkflowContract,
  IUploadProcessingContract,
  IProcessingContentContract,
  IContentQuestionContract,
  IQuestionBrainContract,
  IBrainWorkflowContract,
  IWorkflowDashboardContract,
  IDashboardAnalyticsContract,
  IAnalyticsBrainContract,
  IUploadPipelineContract,
  IContentPublishContract,
  PlatformIntegrationContracts,
} from "./contracts";

export type {
  PlatformEngineMap,
  PlatformEngineInstance,
  IPlatformEventBus,
  IEngineRegistry,
  IDependencyResolver,
  IPlatformContextManager,
  IPlatformStateManager,
  PlatformRouteHandler,
  IPlatformRouter,
  ILifecycleManager,
  IWorkflowOrchestrator,
  IPlatformIntegrationService,
  PlatformIntegrationDependencies,
} from "./services";
