/**
 * Enterprise Identity Platform — email verification service.
 */

import { generateSecureToken, hashToken } from "@/lib/auth/tokens";
import { AuditAction } from "@/lib/generated/prisma";
import type {
  IEmailVerificationService,
  IIdentityStore,
  IdentityResult,
  RequestContext,
} from "@/types/identity-platform";
import { identityFailure, identitySuccess } from "@/types/identity-platform";
import { tokenExpiresAt } from "@/services/identity-platform/utils/identity.utils";
import { emailDeliveryService } from "./email-delivery.service";

export function createEmailVerificationService(
  store: IIdentityStore
): IEmailVerificationService {
  return {
    async sendVerification(userId, context) {
      const user = await store.users.findById(userId);
      if (!user) {
        return identityFailure("NOT_FOUND", "User not found.");
      }

      if (user.emailVerified) {
        return identitySuccess({ message: "Email is already verified." });
      }

      await store.emailVerificationTokens.invalidateAllForUser(userId);

      const rawToken = generateSecureToken(32);
      const tokenHash = hashToken(rawToken);

      await store.emailVerificationTokens.create(
        userId,
        tokenHash,
        tokenExpiresAt(48),
        context.ipAddress
      );

      const verifyUrl = emailDeliveryService.buildEmailVerificationUrl(rawToken);

      await emailDeliveryService.send({
        to: user.email,
        subject: "Verify your ExamPilot AI email",
        html: `<p>Click the link below to verify your email address.</p><p><a href="${verifyUrl}">Verify email</a></p>`,
        text: `Verify your email: ${verifyUrl}`,
      });

      await store.auditLogs.record({
        actorId: userId,
        action: AuditAction.UPDATE,
        resourceType: "user",
        resourceId: userId,
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
        platform: context.platform,
        metadata: { action: "email_verification_sent" },
      });

      return identitySuccess({ message: "Verification email sent." });
    },

    async verify(token, context) {
      const tokenHash = hashToken(token);
      const record = await store.emailVerificationTokens.findByHash(tokenHash);

      if (!record || record.verifiedAt || record.expiresAt < new Date()) {
        return identityFailure("TOKEN_INVALID", "Invalid or expired verification token.");
      }

      const verifiedAt = new Date();
      await store.users.setEmailVerified(record.userId, verifiedAt);
      await store.emailVerificationTokens.markVerified(record.id);

      await store.auditLogs.record({
        actorId: record.userId,
        action: AuditAction.UPDATE,
        resourceType: "user",
        resourceId: record.userId,
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
        platform: context.platform,
        metadata: { action: "email_verified" },
      });

      return identitySuccess(undefined);
    },
  };
}
