"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  createDefaultDashboardContext,
  dashboardService,
} from "@/services/dashboard";
import type {
  DashboardContext,
  DashboardRuntimeState,
  IDashboardService,
  LiveDashboardSnapshot,
  WidgetIdValue,
  WidgetState,
} from "@/types/dashboard";
import { DashboardEventType } from "@/types/dashboard";

type DashboardProviderProps = {
  children: ReactNode;
  context?: Partial<DashboardContext>;
  service?: IDashboardService;
  liveUpdateIntervalMs?: number;
};

type DashboardContextValue = {
  state: DashboardRuntimeState;
  snapshot: LiveDashboardSnapshot | null;
  isLoading: boolean;
  isRefreshing: boolean;
  error: DashboardRuntimeState["error"];
  refresh: () => Promise<void>;
  refreshWidget: (widgetId: WidgetIdValue) => Promise<void>;
  getWidgetState: <TId extends WidgetIdValue>(widgetId: TId) => WidgetState<TId> | undefined;
};

const LiveDashboardContext = createContext<DashboardContextValue | null>(null);

export function DashboardProvider({
  children,
  context: contextOverrides,
  service = dashboardService,
  liveUpdateIntervalMs = 60000,
}: DashboardProviderProps) {
  const [state, setState] = useState<DashboardRuntimeState>(() => service.getState());
  const initialized = useRef(false);
  const dashboardContext = useMemo(
    () => createDefaultDashboardContext(contextOverrides),
    [contextOverrides]
  );

  const syncState = useCallback(() => {
    setState({ ...service.getState() });
  }, [service]);

  const refresh = useCallback(async () => {
    await service.refresh();
    syncState();
  }, [service, syncState]);

  const refreshWidget = useCallback(
    async (widgetId: WidgetIdValue) => {
      await service.refreshWidget(widgetId);
      syncState();
    },
    [service, syncState]
  );

  const getWidgetState = useCallback(
    <TId extends WidgetIdValue>(widgetId: TId) => {
      return service.getState().widgetStates[widgetId] as WidgetState<TId> | undefined;
    },
    [service]
  );

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    (async () => {
      await service.initialize(dashboardContext);
      syncState();
    })();
  }, [service, dashboardContext, syncState]);

  useEffect(() => {
    const unsubLoaded = service.events.subscribe(
      DashboardEventType.SNAPSHOT_LOADED,
      () => syncState()
    );
    const unsubRefreshed = service.events.subscribe(
      DashboardEventType.SNAPSHOT_REFRESHED,
      () => syncState()
    );
    const unsubLive = service.events.subscribe(
      DashboardEventType.LIVE_UPDATE,
      () => syncState()
    );

    return () => {
      unsubLoaded();
      unsubRefreshed();
      unsubLive();
    };
  }, [service, syncState]);

  useEffect(() => {
    if (liveUpdateIntervalMs <= 0) return;

    const interval = setInterval(() => {
      void refresh();
    }, liveUpdateIntervalMs);

    return () => clearInterval(interval);
  }, [liveUpdateIntervalMs, refresh]);

  const value = useMemo<DashboardContextValue>(
    () => ({
      state,
      snapshot: state.snapshot,
      isLoading: state.isLoading,
      isRefreshing: state.isRefreshing,
      error: state.error,
      refresh,
      refreshWidget,
      getWidgetState,
    }),
    [state, refresh, refreshWidget, getWidgetState]
  );

  return (
    <LiveDashboardContext.Provider value={value}>
      {children}
    </LiveDashboardContext.Provider>
  );
}

export function useDashboardContext(): DashboardContextValue {
  const ctx = useContext(LiveDashboardContext);
  if (!ctx) {
    throw new Error("useDashboardContext must be used within DashboardProvider");
  }
  return ctx;
}

export { LiveDashboardContext };
