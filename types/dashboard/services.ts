/**
 * Enterprise Live Dashboard — service interfaces.
 */

import type { DashboardContext, DashboardRuntimeState } from "./state";
import type { LiveDashboardSnapshot } from "./models";
import type { DashboardServiceResult } from "./result";
import type { WidgetIdValue } from "./enums";
import type { IWidgetFactory, IWidgetRegistry } from "./widgets";
import type { IDashboardEventBus } from "./events";

/** Dashboard orchestrator — aggregates data from platform services. */
export type IDashboardOrchestrator = {
  buildSnapshot(context: DashboardContext): Promise<DashboardServiceResult<LiveDashboardSnapshot>>;
  refreshSnapshot(
    context: DashboardContext,
    previous?: LiveDashboardSnapshot
  ): Promise<DashboardServiceResult<LiveDashboardSnapshot>>;
};

/** Top-level dashboard service. */
export type IDashboardService = {
  orchestrator: IDashboardOrchestrator;
  registry: IWidgetRegistry;
  factory: IWidgetFactory;
  events: IDashboardEventBus;

  initialize(context: DashboardContext): Promise<DashboardServiceResult<DashboardRuntimeState>>;
  refresh(): Promise<DashboardServiceResult<LiveDashboardSnapshot>>;
  refreshWidget(widgetId: WidgetIdValue): Promise<DashboardServiceResult<unknown>>;
  getState(): DashboardRuntimeState;
  getSnapshot(): LiveDashboardSnapshot | null;
};

/** Dashboard service dependency injection bundle. */
export type DashboardDependencies = {
  orchestrator?: IDashboardOrchestrator;
  registry?: IWidgetRegistry;
  factory?: IWidgetFactory;
  events?: IDashboardEventBus;
};
