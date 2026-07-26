/**
 * Platform Integration Layer — event router.
 * Routes platform events to registered integration handlers.
 */

import type {
  IDependencyResolver,
  IEngineRegistry,
  IPlatformContextManager,
  IPlatformRouter,
  IPlatformStateManager,
  PlatformEvent,
  PlatformRouteHandler,
  PlatformRouteId,
  PlatformServiceResult,
} from "@/types/platform-integration";
import { PlatformErrorCode } from "@/types/platform-integration";
import { dependencyResolver } from "./dependency-resolver";
import { engineRegistry } from "./engine-registry";
import { platformContextManager } from "./platform-context.manager";
import { platformStateManager } from "./platform-state.manager";
import { platformFailure, platformSuccess } from "./utils/platform.utils";

export type PlatformRouterDependencies = {
  dependencyResolver?: IDependencyResolver;
  registry?: IEngineRegistry;
  contextManager?: IPlatformContextManager;
  stateManager?: IPlatformStateManager;
};

export function createPlatformRouter(
  deps: PlatformRouterDependencies = {}
): IPlatformRouter {
  const resolver = deps.dependencyResolver ?? dependencyResolver;
  const registry = deps.registry ?? engineRegistry;
  const contextManager = deps.contextManager ?? platformContextManager;
  const stateManager = deps.stateManager ?? platformStateManager;
  const routeHandlers = new Map<PlatformRouteId, PlatformRouteHandler>();

  return {
    register(routeId: PlatformRouteId, handler: PlatformRouteHandler): void {
      routeHandlers.set(routeId, handler);
    },

    async route(event: PlatformEvent): Promise<PlatformServiceResult<void>> {
      const routeIds = resolver.resolveEvent(event.type);
      if (routeIds.length === 0) {
        return platformSuccess(undefined);
      }

      const contextResult = contextManager.get(event.sessionId);
      if (!contextResult.success) return contextResult;

      const stateResult = stateManager.get(event.sessionId);
      if (!stateResult.success) return stateResult;

      for (const routeId of routeIds) {
        const validation = resolver.validateRoute(routeId);
        if (!validation.success) return validation;

        for (const engineId of validation.data) {
          if (!registry.has(engineId)) {
            return platformFailure({
              code: PlatformErrorCode.DEPENDENCY_UNRESOLVED,
              message: `Required engine "${engineId}" is not registered for route "${routeId}"`,
            });
          }
        }

        const handler = routeHandlers.get(routeId);
        if (handler) {
          await handler(event, contextResult.data, stateResult.data);
        }
      }

      return platformSuccess(undefined);
    },

    getRoutes(): PlatformRouteId[] {
      return [...routeHandlers.keys()];
    },
  };
}

export const platformRouter = createPlatformRouter();
