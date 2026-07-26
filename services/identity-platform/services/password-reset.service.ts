/**
 * Enterprise Identity Platform — password reset service.
 */

import { hashPassword, validatePasswordStrength } from "@/lib/auth/password";
import { generateSecureToken, hashToken } from "@/lib/auth/tokens";
import { AuditAction, SecurityEventType } from "@/lib/generated/prisma";
import type {
  IIdentityStore,
  IdentityResult,
  IPasswordResetService,
  RequestContext,
} from "@/types/identity-platform";
import { identityFailure, identitySuccess } from "@/types/identity-platform";
import { tokenExpiresAt } from "@/services/identity-platform/utils/identity.utils";
import { emailDeliveryService } from "./email-delivery.service";

export function createPasswordResetService(store: IIdentityStore): IPasswordResetService {
  return {
    async requestReset(email, context) {
      const user = await store.users.findByEmail(email);

      if (!user) {
        return identitySuccess({
          message: "If an account exists, a password reset email has been sent.",
        });
      }

      await store.passwordResetTokens.invalidateAllForUser(user.id);

      const rawToken = generateSecureToken(32);
      const tokenHash = hashToken(rawToken);

      await store.passwordResetTokens.create(
        user.id,
        tokenHash,
        tokenExpiresAt(1),
        context.ipAddress
      );

      const resetUrl = emailDeliveryService.buildPasswordResetUrl(rawToken);

      await emailDeliveryService.send({
        to: user.email,
        subject: "Reset your ExamPilot AI password",
        html: `<p>Click the link below to reset your password. This link expires in 1 hour.</p><p><a href="${resetUrl}">Reset password</a></p>`,
        text: `Reset your password: ${resetUrl}`,
      });

      await store.auditLogs.record({
        actorId: user.id,
        action: AuditAction.UPDATE,
        resourceType: "user",
        resourceId: user.id,
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
        platform: context.platform,
        metadata: { action: "password_reset_requested" },
      });

      return identitySuccess({
        message: "If an account exists, a password reset email has been sent.",
      });
    },

    async confirmReset(token, newPassword, context) {
      const passwordError = validatePasswordStrength(newPassword);
      if (passwordError) {
        return identityFailure("WEAK_PASSWORD", passwordError);
      }

      const tokenHash = hashToken(token);
      const record = await store.passwordResetTokens.findByHash(tokenHash);

      if (!record || record.usedAt || record.expiresAt < new Date()) {
        return identityFailure("TOKEN_INVALID", "Invalid or expired reset token.");
      }

      const passwordHash = await hashPassword(newPassword);

      await store.users.updatePassword(record.userId, passwordHash);
      await store.passwordResetTokens.markUsed(record.id);
      await store.refreshTokens.revokeAllForUser(record.userId);
      await store.sessions.revokeAllForUser(record.userId);

      await store.securityEvents.record({
        userId: record.userId,
        type: SecurityEventType.PASSWORD_CHANGED,
        severity: "MEDIUM",
        title: "Password changed",
        description: "Password was reset via email link.",
        ipAddress: context.ipAddress,
      });

      await store.auditLogs.record({
        actorId: record.userId,
        action: AuditAction.UPDATE,
        resourceType: "user",
        resourceId: record.userId,
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
        platform: context.platform,
        metadata: { action: "password_reset_completed" },
      });

      return identitySuccess(undefined);
    },
  };
}
