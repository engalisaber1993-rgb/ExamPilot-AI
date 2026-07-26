/**
 * Enterprise Production Readiness Platform — service registry.
 */

import type { IProductionServiceRegistry } from "@/types/production-platform";
import { ProductionErrorCode } from "@/types/production-platform";
import { createServiceError } from "../utils/production.utils";

export function createProductionServiceRegistry(): IProductionServiceRegistry {
  const services = new Map<string, unknown>();

  return {
    register<T>(id: string, service: T): void {
      services.set(id, service);
    },

    get<T>(id: string): T {
      const service = services.get(id);
      if (!service) {
        throw createServiceError(
          ProductionErrorCode.NOT_FOUND,
          `Production service "${id}" is not registered`
        );
      }
      return service as T;
    },

    has(id: string): boolean {
      return services.has(id);
    },

    list(): string[] {
      return [...services.keys()];
    },

    clear(): void {
      services.clear();
    },
  };
}

export const productionServiceRegistry = createProductionServiceRegistry();
