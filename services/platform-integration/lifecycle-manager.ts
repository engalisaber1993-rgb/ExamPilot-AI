/**
 * Platform Integration Layer — lifecycle manager.
 * Initializes and shuts down the platform integration layer.
 */

import type {
  IEngineRegistry,
  ILifecycleManager,
  PlatformLifecyclePhase,
  PlatformServiceResult,
} from "@/types/platform-integration";
import {
  PlatformEngineId,
  PlatformErrorCode,
  PlatformLifecyclePhase as Phase,
} from "@/types/platform-integration";
import { aiBrainService } from "@/services/ai-brain";
import { authService } from "@/services/auth";
import { universalContentEngine } from "@/services/content-engine";
import { aiProcessingEngine } from "@/services/ai-processing-engine";
import { learningWorkflowService } from "@/services/learning-workflow";
import { questionEngine } from "@/services/question-engine";
import { uploadEngine } from "@/services/upload-center";
import { prisma } from "@/lib/db/prisma";
import { createEngineRegistry, engineRegistry } from "./engine-registry";
import { platformFailure, platformSuccess } from "./utils/platform.utils";

export type LifecycleManagerDependencies = {
  registry?: IEngineRegistry;
};

export function createLifecycleManager(
  deps: LifecycleManagerDependencies = {}
): ILifecycleManager {
  const registry = deps.registry ?? engineRegistry;
  let phase: PlatformLifecyclePhase = Phase.INITIALIZING;
  let initialized = false;

  return {
    async initialize(): Promise<PlatformServiceResult<void>> {
      if (initialized) {
        return platformSuccess(undefined);
      }

      try {
        registry.register(PlatformEngineId.AUTHENTICATION, authService);
        registry.register(PlatformEngineId.ENTERPRISE_DATABASE, prisma);
        registry.register(PlatformEngineId.AI_BRAIN, aiBrainService);
        registry.register(PlatformEngineId.UPLOAD_CENTER, uploadEngine);
        registry.register(PlatformEngineId.AI_PROCESSING, aiProcessingEngine);
        registry.register(PlatformEngineId.CONTENT_ENGINE, universalContentEngine);
        registry.register(PlatformEngineId.QUESTION_ENGINE, questionEngine);
        registry.register(PlatformEngineId.LEARNING_WORKFLOW, learningWorkflowService);

        initialized = true;
        phase = Phase.AUTHENTICATED;
        return platformSuccess(undefined);
      } catch (error) {
        return platformFailure({
          code: PlatformErrorCode.LIFECYCLE_INVALID,
          message: "Failed to initialize platform engines",
          details: {
            error: error instanceof Error ? error.message : String(error),
          },
        });
      }
    },

    async shutdown(): Promise<PlatformServiceResult<void>> {
      if (!initialized) {
        return platformSuccess(undefined);
      }

      registry.clear();
      initialized = false;
      phase = Phase.SHUTDOWN;
      return platformSuccess(undefined);
    },

    getPhase(): PlatformLifecyclePhase {
      return phase;
    },

    isInitialized(): boolean {
      return initialized;
    },
  };
}

export const lifecycleManager = createLifecycleManager();

/** Factory to bind a fresh registry for testing. */
export function createLifecycleManagerWithRegistry(): ILifecycleManager {
  return createLifecycleManager({ registry: createEngineRegistry() });
}
