/**
 * Enterprise Identity Platform — refresh token rotation service.
 */

import { generateSecureToken, hashToken } from "@/lib/auth/tokens";
import type {
  IIdentityStore,
  IdentityResult,
  IRefreshTokenService,
  RequestContext,
} from "@/types/identity-platform";
import { identityFailure, identitySuccess } from "@/types/identity-platform";
import { newFamilyId, tokenExpiresAt } from "@/services/identity-platform/utils/identity.utils";

const REFRESH_TOKEN_DAYS = 30;

export function createRefreshTokenService(store: IIdentityStore): IRefreshTokenService {
  return {
    async issueTokenPair(userId, sessionId, context) {
      const rawToken = generateSecureToken(48);
      const tokenHash = hashToken(rawToken);
      const familyId = newFamilyId();

      const record = await store.refreshTokens.create({
        userId,
        tokenHash,
        familyId,
        sessionId,
        expiresAt: tokenExpiresAt(REFRESH_TOKEN_DAYS * 24),
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
      });

      const session = await store.sessions.findById(sessionId);
      if (!session) {
        return identityFailure("NOT_FOUND", "Session not found.");
      }

      return identitySuccess({
        accessToken: session.sessionToken,
        refreshToken: rawToken,
        expiresAt: session.expires,
        sessionId,
        refreshTokenId: record.id,
      });
    },

    async rotate(refreshToken, context) {
      const tokenHash = hashToken(refreshToken);
      const existing = await store.refreshTokens.findByHash(tokenHash);

      if (!existing) {
        return identityFailure("TOKEN_INVALID", "Invalid refresh token.");
      }

      if (existing.revokedAt) {
        await store.refreshTokens.revokeFamily(existing.familyId);
        await store.securityEvents.record({
          userId: existing.userId,
          type: "SUSPICIOUS_LOGIN",
          severity: "HIGH",
          title: "Refresh token reuse detected",
          description: "A revoked refresh token was reused. All tokens in the family were revoked.",
          ipAddress: context.ipAddress,
        });
        return identityFailure("TOKEN_REUSED", "Refresh token has been revoked.");
      }

      if (existing.expiresAt < new Date()) {
        await store.refreshTokens.revoke(existing.id);
        return identityFailure("TOKEN_EXPIRED", "Refresh token has expired.");
      }

      const session = existing.sessionId
        ? await store.sessions.findById(existing.sessionId)
        : null;

      if (!session || session.revokedAt || session.expires < new Date()) {
        await store.refreshTokens.revoke(existing.id);
        return identityFailure("SESSION_REVOKED", "Associated session is no longer valid.");
      }

      const rawToken = generateSecureToken(48);
      const newHash = hashToken(rawToken);

      const replacement = await store.refreshTokens.create({
        userId: existing.userId,
        tokenHash: newHash,
        familyId: existing.familyId,
        sessionId: existing.sessionId,
        expiresAt: tokenExpiresAt(REFRESH_TOKEN_DAYS * 24),
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
      });

      await store.refreshTokens.revoke(existing.id, replacement.id);
      await store.sessions.touch(session.id);

      return identitySuccess({
        accessToken: session.sessionToken,
        refreshToken: rawToken,
        expiresAt: session.expires,
        sessionId: session.id,
        refreshTokenId: replacement.id,
      });
    },

    async revokeAllForUser(userId) {
      const count = await store.refreshTokens.revokeAllForUser(userId);
      return identitySuccess(count);
    },
  };
}
