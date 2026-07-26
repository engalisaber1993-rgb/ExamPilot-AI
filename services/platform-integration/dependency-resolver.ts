/**
 * Platform Integration Layer — route and event dependency resolver.
 */

import type {
  IDependencyResolver,
  PlatformEngineId,
  PlatformEventType,
  PlatformRouteId,
  PlatformServiceResult,
} from "@/types/platform-integration";
import {
  PlatformEngineId as EngineId,
  PlatformErrorCode,
  PlatformEventType as EventType,
  PlatformRouteId as RouteId,
} from "@/types/platform-integration";
import { platformFailure, platformSuccess } from "./utils/platform.utils";

const ROUTE_DEPENDENCIES: Record<PlatformRouteId, PlatformEngineId[]> = {
  [RouteId.AUTH_TO_DASHBOARD]: [EngineId.AUTHENTICATION, EngineId.ENTERPRISE_DATABASE],
  [RouteId.DASHBOARD_TO_WORKFLOW]: [
    EngineId.LEARNING_WORKFLOW,
    EngineId.ENTERPRISE_DATABASE,
  ],
  [RouteId.UPLOAD_TO_PROCESSING]: [EngineId.UPLOAD_CENTER, EngineId.AI_PROCESSING],
  [RouteId.PROCESSING_TO_CONTENT]: [EngineId.AI_PROCESSING, EngineId.CONTENT_ENGINE],
  [RouteId.CONTENT_TO_QUESTION]: [EngineId.CONTENT_ENGINE, EngineId.QUESTION_ENGINE],
  [RouteId.QUESTION_TO_BRAIN]: [EngineId.QUESTION_ENGINE, EngineId.AI_BRAIN],
  [RouteId.BRAIN_TO_WORKFLOW]: [EngineId.AI_BRAIN, EngineId.LEARNING_WORKFLOW],
  [RouteId.WORKFLOW_TO_DASHBOARD]: [EngineId.LEARNING_WORKFLOW],
  [RouteId.DASHBOARD_TO_ANALYTICS]: [
    EngineId.LEARNING_WORKFLOW,
    EngineId.QUESTION_ENGINE,
  ],
  [RouteId.ANALYTICS_TO_BRAIN]: [EngineId.AI_BRAIN, EngineId.LEARNING_WORKFLOW],
};

const EVENT_ROUTES: Partial<Record<PlatformEventType, PlatformRouteId[]>> = {
  [EventType.USER_CREATED]: [RouteId.AUTH_TO_DASHBOARD],
  [EventType.PROGRAM_SELECTED]: [
    RouteId.AUTH_TO_DASHBOARD,
    RouteId.DASHBOARD_TO_WORKFLOW,
  ],
  [EventType.UPLOAD_COMPLETED]: [RouteId.UPLOAD_TO_PROCESSING],
  [EventType.PROCESSING_COMPLETED]: [RouteId.PROCESSING_TO_CONTENT],
  [EventType.CONTENT_PUBLISHED]: [RouteId.CONTENT_TO_QUESTION],
  [EventType.QUESTIONS_GENERATED]: [RouteId.QUESTION_TO_BRAIN],
  [EventType.FLASHCARDS_GENERATED]: [RouteId.CONTENT_TO_QUESTION],
  [EventType.MOCK_EXAM_GENERATED]: [RouteId.QUESTION_TO_BRAIN],
  [EventType.WORKFLOW_UPDATED]: [
    RouteId.WORKFLOW_TO_DASHBOARD,
    RouteId.DASHBOARD_TO_ANALYTICS,
  ],
  [EventType.READINESS_CHANGED]: [
    RouteId.ANALYTICS_TO_BRAIN,
    RouteId.BRAIN_TO_WORKFLOW,
  ],
  [EventType.MISSION_COMPLETED]: [RouteId.WORKFLOW_TO_DASHBOARD],
  [EventType.EXAM_COMPLETED]: [
    RouteId.QUESTION_TO_BRAIN,
    RouteId.DASHBOARD_TO_ANALYTICS,
  ],
  [EventType.SUBSCRIPTION_CHANGED]: [RouteId.AUTH_TO_DASHBOARD],
  [EventType.PAYMENT_COMPLETED]: [RouteId.AUTH_TO_DASHBOARD],
};

export function createDependencyResolver(): IDependencyResolver {
  return {
    resolveRoute(routeId: PlatformRouteId): PlatformEngineId[] {
      return ROUTE_DEPENDENCIES[routeId] ?? [];
    },

    resolveEvent(eventType: PlatformEventType): PlatformRouteId[] {
      return EVENT_ROUTES[eventType] ?? [];
    },

    validateRoute(routeId: PlatformRouteId): PlatformServiceResult<PlatformEngineId[]> {
      const deps = this.resolveRoute(routeId);
      if (deps.length === 0) {
        return platformFailure({
          code: PlatformErrorCode.ROUTE_NOT_FOUND,
          message: `No dependencies defined for route "${routeId}"`,
        });
      }
      return platformSuccess(deps);
    },
  };
}

export const dependencyResolver = createDependencyResolver();
