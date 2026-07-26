/**
 * Enterprise Production Readiness Platform — feature flags and maintenance mode services.
 */

import type {
  FeatureFlag,
  IFeatureFlagsService,
  IMaintenanceModeService,
  MaintenanceModeConfig,
} from "@/types/production-platform";
import type { IProductionStore } from "@/types/production-platform";
import { createFeatureFlag, createDefaultFeatureFlags } from "../factory/production.factory";
import { generateEntityId, paginate, success } from "../utils/production.utils";
import { prismaProductionStore } from "@/lib/repositories/default-stores";

export type FeatureMaintenanceDependencies = {
  store?: IProductionStore;
};

export function createFeatureFlagsService(deps: FeatureMaintenanceDependencies = {}): IFeatureFlagsService {
  const store = deps.store ?? prismaProductionStore;
  let initialized = false;

  async function ensureDefaults() {
    if (initialized) return;
    for (const flag of createDefaultFeatureFlags()) {
      await store.featureFlags.save(flag);
    }
    initialized = true;
  }

  return {
    async isEnabled(key, context) {
      await ensureDefaults();
      const flag = await store.featureFlags.findByKey(key);
      if (!flag) return success(false);
      if (!flag.enabled) return success(false);
      if (flag.environments && context?.environment) {
        return success(flag.environments.includes(context.environment));
      }
      if (flag.allowedUserIds && context?.userId) {
        return success(flag.allowedUserIds.includes(context.userId));
      }
      return success(flag.enabled);
    },

    async getFlag(key) {
      await ensureDefaults();
      const flag = await store.featureFlags.findByKey(key);
      if (!flag) return { success: false, error: { code: "NOT_FOUND", message: `Feature flag not found: ${key}` } };
      return success(flag);
    },

    async setFlag(flag) {
      await store.featureFlags.save(flag);
      return success(flag);
    },

    async list(query) {
      await ensureDefaults();
      const all = await store.featureFlags.list();
      return success(paginate(all, query));
    },

    async delete(id) {
      await store.featureFlags.delete(id);
      return success(undefined);
    },
  };
}

export function createMaintenanceModeService(): IMaintenanceModeService {
  let config: MaintenanceModeConfig = { enabled: false };

  return {
    async getConfig() {
      return success(config);
    },

    async enable(message) {
      config = { enabled: true, message: message ?? "System is under maintenance. Please try again later." };
      return success(config);
    },

    async disable() {
      config = { enabled: false };
      return success(config);
    },

    async isActive() {
      return success(config.enabled);
    },

    async checkAccess(ipAddress, userId) {
      if (!config.enabled) return success({ allowed: true });
      if (userId && config.allowedUserIds?.includes(userId)) return success({ allowed: true });
      if (ipAddress && config.allowedIpAddresses?.includes(ipAddress)) return success({ allowed: true });
      return success({ allowed: false });
    },
  };
}

export const featureFlagsService = createFeatureFlagsService();
export const maintenanceModeService = createMaintenanceModeService();
