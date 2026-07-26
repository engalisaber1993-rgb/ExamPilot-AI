/**
 * Enterprise Admin Platform — navigation types.
 */

import type { AdminNavigationGroup, AdminNavigationItem } from "./models";
import type { AdminModuleCategory, AdminModuleId } from "./enums";
import type { AdminServiceResult } from "./result";

/** Navigation registry contract. */
export interface INavigationRegistry {
  register(item: AdminNavigationItem): void;
  registerGroup(group: AdminNavigationGroup): void;
  getItem(moduleId: AdminModuleId): AdminNavigationItem | undefined;
  getGroups(): AdminNavigationGroup[];
  getFlatItems(): AdminNavigationItem[];
  buildNavigation(): AdminNavigationGroup[];
}

/** Navigation service contract. */
export interface INavigationService {
  getNavigation(): AdminServiceResult<AdminNavigationGroup[]>;
  getModuleRoute(moduleId: AdminModuleId): AdminServiceResult<string>;
  getItemsByCategory(category: AdminModuleCategory): AdminServiceResult<AdminNavigationItem[]>;
}
