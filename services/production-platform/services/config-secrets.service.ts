/**
 * Enterprise Production Readiness Platform — config and secrets services.
 */

import { env } from "@/config/env";
import type {
  EnvironmentConfig,
  IConfigService,
  ISecretsService,
  SecretReference,
} from "@/types/production-platform";
import type { ProductionPlatformConfig } from "@/types/production-platform";
import { generateEntityId, nowIso, success } from "../utils/production.utils";

export type ConfigServiceDependencies = {
  platformConfig?: ProductionPlatformConfig;
};

export function createConfigService(deps: ConfigServiceDependencies = {}): IConfigService {
  const platformConfig = deps.platformConfig;

  return {
    async getEnvironment() {
      const config: EnvironmentConfig = {
        name: (platformConfig?.environment ?? env.nodeEnv) as EnvironmentConfig["name"],
        appUrl: env.appUrl,
        databaseUrl: env.databaseUrl,
        logLevel: platformConfig?.logLevel ?? "info",
        enableMetrics: platformConfig?.enableMetrics ?? true,
        enableTracing: false,
        deploymentTarget: "docker",
        version: platformConfig?.version ?? "0.1.0",
      };
      return success(config);
    },

    async validate() {
      const errors: string[] = [];
      if (!env.databaseUrl && env.isProd) errors.push("DATABASE_URL is required in production");
      if (!env.authSecret && env.isProd) errors.push("AUTH_SECRET is required in production");
      return success({ valid: errors.length === 0, errors });
    },

    async reload() {
      return this.getEnvironment();
    },
  };
}

export function createSecretsService(): ISecretsService {
  const references: SecretReference[] = [
    { key: "AUTH_SECRET", description: "NextAuth session encryption secret" },
    { key: "DATABASE_URL", description: "PostgreSQL connection string" },
    { key: "AI_API_KEY", description: "AI provider API key" },
  ];

  return {
    async getSecret(key: string) {
      const value = process.env[key];
      if (!value) return { success: false, error: { code: "SECRET_NOT_FOUND", message: `Secret not found: ${key}` } };
      return success(value);
    },

    async listReferences() {
      return success(references);
    },

    async rotate(key: string) {
      const ref: SecretReference = {
        key,
        lastRotatedAt: nowIso(),
        rotationPolicyDays: 90,
      };
      return success(ref);
    },

    async validateAll() {
      const missing = references
        .filter((r) => !process.env[r.key] && r.key !== "AI_API_KEY")
        .map((r) => r.key);
      return success({ valid: missing.length === 0, missing });
    },
  };
}

export const configService = createConfigService();
export const secretsService = createSecretsService();
