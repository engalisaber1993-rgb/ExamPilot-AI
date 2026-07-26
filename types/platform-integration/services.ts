/**
 * Platform Integration Layer — service interfaces.
 */

import type { PrismaClient } from "@/lib/db/prisma";
import type { IAiProcessingEngine } from "@/types/ai-processing-engine";
import type { IQuestionEngine } from "@/types/question-engine";
import type { ILearningWorkflowService } from "@/types/learning-workflow";
import type { IUploadEngine } from "@/types/upload-center";
import type { authService } from "@/services/auth";
import type { aiBrainService } from "@/services/ai-brain";
import type { universalContentEngine } from "@/services/content-engine";
import type {
  PlatformIntegrationContracts,
  IContentPublishContract,
} from "./contracts";
import type { PlatformContext, PlatformContextPatch } from "./context";
import type {
  PlatformEvent,
  PlatformEventHandler,
  PlatformEventPayloadMap,
} from "./events";
import type {
  PlatformEngineId,
  PlatformEventType,
  PlatformLifecyclePhase,
  PlatformRouteId,
} from "./enums";
import type { PlatformServiceResult } from "./result";
import type { PlatformState, PlatformStatePatch } from "./state";

/** Typed map of registered platform engines. */
export type PlatformEngineMap = {
  [PlatformEngineId.AUTHENTICATION]: typeof authService;
  [PlatformEngineId.ENTERPRISE_DATABASE]: PrismaClient;
  [PlatformEngineId.AI_BRAIN]: typeof aiBrainService;
  [PlatformEngineId.UPLOAD_CENTER]: IUploadEngine;
  [PlatformEngineId.AI_PROCESSING]: IAiProcessingEngine;
  [PlatformEngineId.CONTENT_ENGINE]: typeof universalContentEngine;
  [PlatformEngineId.QUESTION_ENGINE]: IQuestionEngine;
  [PlatformEngineId.LEARNING_WORKFLOW]: ILearningWorkflowService;
};

export type PlatformEngineInstance<T extends PlatformEngineId = PlatformEngineId> =
  PlatformEngineMap[T];

export interface IPlatformEventBus {
  publish(event: PlatformEvent): Promise<void>;
  publishTyped<T extends PlatformEventType>(
    type: T,
    base: Omit<PlatformEvent, "type" | "payload"> & {
      payload: PlatformEventPayloadMap[T];
    }
  ): Promise<void>;
  subscribe<T extends PlatformEventType>(
    type: T,
    handler: PlatformEventHandler<Extract<PlatformEvent, { type: T }>>
  ): () => void;
  subscribeAll(handler: PlatformEventHandler): () => void;
  clear(): void;
}

export interface IEngineRegistry {
  register<T extends PlatformEngineId>(
    id: T,
    engine: PlatformEngineMap[T]
  ): void;
  get<T extends PlatformEngineId>(id: T): PlatformEngineMap[T];
  has(id: PlatformEngineId): boolean;
  list(): PlatformEngineId[];
  clear(): void;
}

export interface IDependencyResolver {
  resolveRoute(routeId: PlatformRouteId): PlatformEngineId[];
  resolveEvent(eventType: PlatformEventType): PlatformRouteId[];
  validateRoute(routeId: PlatformRouteId): PlatformServiceResult<PlatformEngineId[]>;
}

export interface IPlatformContextManager {
  create(
    userId: string,
    auth: PlatformContext["auth"]
  ): PlatformContext;
  get(sessionId: string): PlatformServiceResult<PlatformContext>;
  update(
    sessionId: string,
    patch: PlatformContextPatch
  ): PlatformServiceResult<PlatformContext>;
  delete(sessionId: string): void;
}

export interface IPlatformStateManager {
  create(sessionId: string): PlatformState;
  get(sessionId: string): PlatformServiceResult<PlatformState>;
  update(
    sessionId: string,
    patch: PlatformStatePatch
  ): PlatformServiceResult<PlatformState>;
  setPhase(
    sessionId: string,
    phase: PlatformLifecyclePhase
  ): PlatformServiceResult<PlatformState>;
  delete(sessionId: string): void;
}

export type PlatformRouteHandler = (
  event: PlatformEvent,
  context: PlatformContext,
  state: PlatformState
) => Promise<void>;

export interface IPlatformRouter {
  register(routeId: PlatformRouteId, handler: PlatformRouteHandler): void;
  route(event: PlatformEvent): Promise<PlatformServiceResult<void>>;
  getRoutes(): PlatformRouteId[];
}

export interface ILifecycleManager {
  initialize(): Promise<PlatformServiceResult<void>>;
  shutdown(): Promise<PlatformServiceResult<void>>;
  getPhase(): PlatformLifecyclePhase;
  isInitialized(): boolean;
}

export interface IWorkflowOrchestrator {
  onUserCreated(
    sessionId: string,
    userId: string
  ): Promise<PlatformServiceResult<void>>;
  onProgramSelected(
    sessionId: string,
    certificationId: string,
    programName?: string
  ): Promise<PlatformServiceResult<void>>;
  onUploadCompleted(
    sessionId: string,
    uploadId: string,
    pipelineResult?: import("@/types/upload-center").UploadPipelineResult
  ): Promise<PlatformServiceResult<void>>;
  onProcessingCompleted(
    sessionId: string,
    processingId: string,
    resourceId: string,
    result?: import("@/types/ai-processing-engine").AiProcessingResult
  ): Promise<PlatformServiceResult<void>>;
  refreshDashboard(sessionId: string): Promise<PlatformServiceResult<PlatformState>>;
  syncAnalytics(sessionId: string): Promise<PlatformServiceResult<void>>;
}

export interface IPlatformIntegrationService {
  readonly eventBus: IPlatformEventBus;
  readonly registry: IEngineRegistry;
  readonly dependencyResolver: IDependencyResolver;
  readonly contextManager: IPlatformContextManager;
  readonly stateManager: IPlatformStateManager;
  readonly router: IPlatformRouter;
  readonly lifecycle: ILifecycleManager;
  readonly orchestrator: IWorkflowOrchestrator;
  readonly contracts: PlatformIntegrationContracts & {
    contentPublish: IContentPublishContract;
  };

  initialize(): Promise<PlatformServiceResult<void>>;
  shutdown(): Promise<PlatformServiceResult<void>>;
  startSession(
    userId: string,
    auth: PlatformContext["auth"]
  ): PlatformServiceResult<{ sessionId: string; context: PlatformContext }>;
  endSession(sessionId: string): void;
  getSession(
    sessionId: string
  ): PlatformServiceResult<{ context: PlatformContext; state: PlatformState }>;
}

export type PlatformIntegrationDependencies = {
  registry?: IEngineRegistry;
  eventBus?: IPlatformEventBus;
  dependencyResolver?: IDependencyResolver;
  contextManager?: IPlatformContextManager;
  stateManager?: IPlatformStateManager;
  router?: IPlatformRouter;
  lifecycle?: ILifecycleManager;
  orchestrator?: IWorkflowOrchestrator;
  contracts?: PlatformIntegrationContracts & {
    contentPublish: IContentPublishContract;
  };
};
