/**
 * Enterprise Admin Platform — navigation registry.
 */

import type {
  AdminModuleCategory,
  AdminModuleId,
  AdminNavigationGroup,
  AdminNavigationItem,
  INavigationRegistry,
  INavigationService,
} from "@/types/admin-platform";
import { adminSuccess, AdminErrorCode, adminFailure } from "@/types/admin-platform";
import {
  ADMIN_MODULE_CATEGORY_LABELS,
} from "../modules/module-definitions";

export function createNavigationRegistry(): INavigationRegistry & INavigationService {
  const items = new Map<AdminModuleId, AdminNavigationItem>();
  const groups = new Map<AdminModuleCategory, AdminNavigationGroup>();

  return {
    register(item) {
      items.set(item.moduleId, item);
    },

    registerGroup(group) {
      groups.set(group.category, group);
    },

    getItem(moduleId) {
      return items.get(moduleId);
    },

    getGroups() {
      return [...groups.values()].sort((a, b) => a.sortOrder - b.sortOrder);
    },

    getFlatItems() {
      return [...items.values()].sort((a, b) => a.sortOrder - b.sortOrder);
    },

    buildNavigation() {
      const flat = this.getFlatItems();
      const categoryMap = new Map<AdminModuleCategory, AdminNavigationItem[]>();

      for (const item of flat) {
        const list = categoryMap.get(item.category) ?? [];
        list.push(item);
        categoryMap.set(item.category, list);
      }

      const built: AdminNavigationGroup[] = [];
      for (const [category, categoryItems] of categoryMap) {
        built.push({
          category,
          label: ADMIN_MODULE_CATEGORY_LABELS[category],
          items: categoryItems.sort((a, b) => a.sortOrder - b.sortOrder),
          sortOrder: categoryItems[0]?.sortOrder ?? 0,
        });
      }

      return built.sort((a, b) => a.sortOrder - b.sortOrder);
    },

    getNavigation() {
      return adminSuccess(this.buildNavigation());
    },

    getModuleRoute(moduleId) {
      const item = items.get(moduleId);
      if (!item) {
        return adminFailure(AdminErrorCode.NOT_FOUND, `Navigation item not found: ${moduleId}`);
      }
      return adminSuccess(item.route);
    },

    getItemsByCategory(category) {
      const filtered = this.getFlatItems().filter((i) => i.category === category);
      return adminSuccess(filtered);
    },
  };
}

export const navigationRegistry = createNavigationRegistry();
