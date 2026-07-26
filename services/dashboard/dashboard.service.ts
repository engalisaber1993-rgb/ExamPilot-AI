/**
 * Enterprise Live Dashboard — top-level service.
 * Coordinates orchestrator, widget registry, factory, and event bus.
 */

import {
  DashboardErrorCode,
  DashboardEventType,
  WidgetStatus,
} from "@/types/dashboard/enums";
import type { LiveDashboardSnapshot } from "@/types/dashboard/models";
import {
  createDashboardError,
  dashboardFailure,
  dashboardSuccess,
} from "@/types/dashboard/result";
import type {
  DashboardContext,
  DashboardRuntimeState,
} from "@/types/dashboard/state";
import type {
  DashboardDependencies,
  IDashboardService,
} from "@/types/dashboard/services";
import type { WidgetIdValue } from "@/types/dashboard/enums";
import type { WidgetState } from "@/types/dashboard/widgets";
import type { DashboardServiceResult } from "@/types/dashboard/result";
import { dashboardEventBus, createDashboardEventBus } from "./events/dashboard-events";
import { widgetFactory, createWidgetFactory } from "./factory/widget.factory";
import { widgetRegistry, createWidgetRegistry } from "./registry/widget.registry";
import { dashboardOrchestrator, createDashboardOrchestrator } from "./orchestrator/dashboard-orchestrator";
import { nowIso } from "./utils/dashboard.utils";

const DEFAULT_USER_ID = "user-001";
const DEFAULT_CERT_ID = "cfm";

export function createDefaultDashboardContext(
  overrides: Partial<DashboardContext> = {}
): DashboardContext {
  return {
    userId: DEFAULT_USER_ID,
    certificationId: DEFAULT_CERT_ID,
    language: "en",
    ...overrides,
  };
}

export function createDashboardService(
  deps: DashboardDependencies = {}
): IDashboardService {
  const orchestrator = deps.orchestrator ?? dashboardOrchestrator;
  const registry = deps.registry ?? widgetRegistry;
  const factory = deps.factory ?? widgetFactory;
  const events = deps.events ?? dashboardEventBus;

  let state: DashboardRuntimeState = {
    context: createDefaultDashboardContext(),
    snapshot: null,
    widgetStates: {},
    isLoading: false,
    isRefreshing: false,
    error: null,
    lastUpdatedAt: null,
  };

  function buildWidgetStates(snapshot: LiveDashboardSnapshot): Partial<Record<WidgetIdValue, WidgetState>> {
    const widgetStates: Partial<Record<WidgetIdValue, WidgetState>> = {};
    const instances = factory.createAll();

    for (const instance of instances) {
      const data = instance.getData(snapshot);
      const isEmpty = instance.isEmpty(snapshot);

      widgetStates[instance.definition.id] = {
        id: instance.definition.id,
        status: isEmpty ? WidgetStatus.EMPTY : WidgetStatus.SUCCESS,
        data,
        error: null,
        lastUpdatedAt: snapshot.generatedAt,
        isRefreshing: false,
      };
    }

    return widgetStates;
  }

  return {
    orchestrator,
    registry,
    factory,
    events,

    async initialize(context) {
      state = {
        ...state,
        context,
        isLoading: true,
        error: null,
      };

      const result = await orchestrator.buildSnapshot(context);

      if (!result.success) {
        state = { ...state, isLoading: false, error: result.error };
        return dashboardFailure(result.error);
      }

      state = {
        ...state,
        snapshot: result.data,
        widgetStates: buildWidgetStates(result.data),
        isLoading: false,
        lastUpdatedAt: result.data.generatedAt,
      };

      await events.publishTyped(DashboardEventType.SNAPSHOT_LOADED, {
        timestamp: nowIso(),
        userId: context.userId,
        payload: { snapshot: result.data },
      });

      return dashboardSuccess(state);
    },

    async refresh() {
      state = { ...state, isRefreshing: true, error: null };

      const result = await orchestrator.refreshSnapshot(
        state.context,
        state.snapshot ?? undefined
      );

      if (!result.success) {
        state = { ...state, isRefreshing: false, error: result.error };
        return dashboardFailure(result.error);
      }

      state = {
        ...state,
        snapshot: result.data,
        widgetStates: buildWidgetStates(result.data),
        isRefreshing: false,
        lastUpdatedAt: result.data.generatedAt,
      };

      await events.publishTyped(DashboardEventType.SNAPSHOT_REFRESHED, {
        timestamp: nowIso(),
        userId: state.context.userId,
        payload: { snapshot: result.data },
      });

      await events.publishTyped(DashboardEventType.LIVE_UPDATE, {
        timestamp: nowIso(),
        userId: state.context.userId,
        payload: { timestamp: nowIso() },
      });

      return dashboardSuccess(result.data);
    },

    async refreshWidget(widgetId) {
      const definition = registry.get(widgetId);
      if (!definition) {
        return dashboardFailure(
          createDashboardError(
            DashboardErrorCode.WIDGET_FETCH_FAILED,
            `Widget not found: ${widgetId}`,
            undefined,
            widgetId
          )
        );
      }

      if (!state.snapshot) {
        const initResult = await this.initialize(state.context);
        if (!initResult.success) return dashboardFailure(initResult.error);
      }

      const currentState = state.widgetStates[widgetId];
      state.widgetStates[widgetId] = {
        ...currentState,
        id: widgetId,
        status: WidgetStatus.LOADING,
        isRefreshing: true,
        error: null,
      } as WidgetState;

      await events.publishTyped(DashboardEventType.WIDGET_REFRESH, {
        timestamp: nowIso(),
        userId: state.context.userId,
        payload: { widgetId },
      });

      const refreshResult = await this.refresh();
      if (!refreshResult.success) {
        state.widgetStates[widgetId] = {
          ...state.widgetStates[widgetId],
          id: widgetId,
          status: WidgetStatus.ERROR,
          isRefreshing: false,
          error: refreshResult.error,
        } as WidgetState;

        await events.publishTyped(DashboardEventType.WIDGET_ERROR, {
          timestamp: nowIso(),
          userId: state.context.userId,
          payload: { widgetId, error: refreshResult.error },
        });

        return dashboardFailure(refreshResult.error);
      }

      const instance = factory.create(widgetId);
      const data = instance?.getData(refreshResult.data) ?? null;
      const isEmpty = instance?.isEmpty(refreshResult.data) ?? true;

      state.widgetStates[widgetId] = {
        id: widgetId,
        status: isEmpty ? WidgetStatus.EMPTY : WidgetStatus.SUCCESS,
        data,
        error: null,
        lastUpdatedAt: refreshResult.data.generatedAt,
        isRefreshing: false,
      };

      await events.publishTyped(DashboardEventType.WIDGET_LOADED, {
        timestamp: nowIso(),
        userId: state.context.userId,
        payload: { widgetId, data },
      });

      return dashboardSuccess(data);
    },

    getState() {
      return state;
    },

    getSnapshot() {
      return state.snapshot;
    },
  };
}

export const dashboardService = createDashboardService();

export {
  createDashboardOrchestrator,
  dashboardOrchestrator,
  createWidgetRegistry,
  widgetRegistry,
  createWidgetFactory,
  widgetFactory,
  createDashboardEventBus,
  dashboardEventBus,
};
