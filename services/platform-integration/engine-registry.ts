/**
 * Platform Integration Layer — singleton engine registry.
 */

import type {
  IEngineRegistry,
  PlatformEngineId,
  PlatformEngineMap,
} from "@/types/platform-integration";
import { PlatformErrorCode } from "@/types/platform-integration";
import { createPlatformError } from "./utils/platform.utils";

export function createEngineRegistry(): IEngineRegistry {
  const engines = new Map<PlatformEngineId, PlatformEngineMap[PlatformEngineId]>();

  return {
    register<T extends PlatformEngineId>(
      id: T,
      engine: PlatformEngineMap[T]
    ): void {
      engines.set(id, engine);
    },

    get<T extends PlatformEngineId>(id: T): PlatformEngineMap[T] {
      const engine = engines.get(id);
      if (!engine) {
        throw createPlatformError(
          PlatformErrorCode.ENGINE_NOT_REGISTERED,
          `Engine "${id}" is not registered`
        );
      }
      return engine as PlatformEngineMap[T];
    },

    has(id: PlatformEngineId): boolean {
      return engines.has(id);
    },

    list(): PlatformEngineId[] {
      return [...engines.keys()];
    },

    clear(): void {
      engines.clear();
    },
  };
}

export const engineRegistry = createEngineRegistry();
