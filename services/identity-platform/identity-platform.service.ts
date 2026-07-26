/**
 * Enterprise Identity Platform — top-level orchestrator service.
 */

import { prismaIdentityStore } from "@/lib/repositories/identity-platform/prisma-identity.repository";
import type {
  IdentityPlatformDependencies,
  IIdentityPlatformService,
} from "@/types/identity-platform";

import { createAuditLogService } from "./services/audit.service";
import { createDeviceManagementService } from "./services/device.service";
import { createEmailVerificationService } from "./services/email-verification.service";
import { createLoginHistoryService } from "./services/login-history.service";
import { createMfaService } from "./services/mfa.service";
import { createOrganizationService } from "./services/organization.service";
import { createPasswordResetService } from "./services/password-reset.service";
import { createRefreshTokenService } from "./services/refresh-token.service";
import { createSecurityEventService } from "./services/security-event.service";
import { createSessionManagementService } from "./services/session.service";

export function createIdentityPlatformService(
  deps: IdentityPlatformDependencies = {}
): IIdentityPlatformService {
  const store = deps.store ?? prismaIdentityStore;

  return {
    store,
    sessions: createSessionManagementService(store),
    refreshTokens: createRefreshTokenService(store),
    devices: createDeviceManagementService(store),
    loginHistory: createLoginHistoryService(store),
    auditLogs: createAuditLogService(store),
    securityEvents: createSecurityEventService(store),
    passwordReset: createPasswordResetService(store),
    emailVerification: createEmailVerificationService(store),
    mfa: createMfaService(store),
    organizations: createOrganizationService(store),
  };
}

export const identityPlatform = createIdentityPlatformService();
