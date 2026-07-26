/**
 * Enterprise Identity Platform — session management service.
 */

import { generateSessionToken } from "@/lib/auth/tokens";
import { AuditAction } from "@/lib/generated/prisma";
import type {
  IIdentityStore,
  IdentityResult,
  ISessionManagementService,
  RequestContext,
  SessionQuery,
} from "@/types/identity-platform";
import { identityFailure, identitySuccess } from "@/types/identity-platform";
import { sessionExpiresAt } from "@/services/identity-platform/utils/identity.utils";

export function createSessionManagementService(
  store: IIdentityStore
): ISessionManagementService {
  return {
    async createSession(userId, context, options = {}) {
      const session = await store.sessions.create({
        userId,
        sessionToken: generateSessionToken(),
        expires: sessionExpiresAt(options.expiresInDays ?? 30),
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
        platform: context.platform,
        deviceId: options.deviceId ?? null,
      });

      await store.auditLogs.record({
        actorId: userId,
        action: AuditAction.LOGIN,
        resourceType: "session",
        resourceId: session.id,
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
        platform: context.platform,
      });

      return identitySuccess(session);
    },

    async listSessions(query) {
      const result = await store.sessions.list(query);
      return identitySuccess(result);
    },

    async revokeSession(sessionId, actorId) {
      const session = await store.sessions.findById(sessionId);
      if (!session) {
        return identityFailure("NOT_FOUND", "Session not found.");
      }

      await store.sessions.revoke(sessionId);
      await store.refreshTokens.revokeAllForUser(session.userId);

      await store.auditLogs.record({
        actorId,
        action: AuditAction.LOGOUT,
        resourceType: "session",
        resourceId: sessionId,
      });

      return identitySuccess(undefined);
    },

    async revokeAllSessions(userId, exceptSessionId) {
      const count = await store.sessions.revokeAllForUser(userId, exceptSessionId);
      await store.refreshTokens.revokeAllForUser(userId);
      return identitySuccess(count);
    },

    async touchSession(sessionId) {
      await store.sessions.touch(sessionId);
    },
  };
}
