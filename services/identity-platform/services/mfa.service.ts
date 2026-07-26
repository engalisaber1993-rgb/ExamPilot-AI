/**
 * Enterprise Identity Platform — MFA / two-factor authentication service.
 */

import {
  buildTotp,
  generateBackupCodes,
  generateTotpSecret,
  hashBackupCode,
  verifyBackupCode,
  verifyTotpCode,
} from "@/lib/auth/totp";
import { AuditAction, MfaType, SecurityEventType } from "@/lib/generated/prisma";
import type {
  IMfaService,
  IIdentityStore,
  IdentityResult,
  RequestContext,
} from "@/types/identity-platform";
import { identityFailure, identitySuccess } from "@/types/identity-platform";

export function createMfaService(store: IIdentityStore): IMfaService {
  return {
    async setup(userId) {
      const user = await store.users.findById(userId);
      if (!user) {
        return identityFailure("NOT_FOUND", "User not found.");
      }

      const existing = await store.mfa.findActiveTotp(userId);
      if (existing) {
        return identityFailure("MFA_ALREADY_ENABLED", "MFA is already enabled.");
      }

      await store.mfa.revokeAllForUser(userId);

      const secret = generateTotpSecret();
      const totp = buildTotp(user.email, secret);
      const backupCodes = generateBackupCodes();

      const pending = await store.mfa.create({
        userId,
        type: MfaType.TOTP,
        secret,
        label: "Authenticator app",
        isPrimary: true,
      });

      for (const code of backupCodes) {
        await store.mfa.create({
          userId,
          type: MfaType.BACKUP_CODE,
          secret: hashBackupCode(code),
          label: "Backup code",
        });
      }

      await store.auditLogs.record({
        actorId: userId,
        action: AuditAction.CREATE,
        resourceType: "mfa_credential",
        resourceId: pending.id,
        metadata: { type: MfaType.TOTP, status: "pending_verification" },
      });

      return identitySuccess({
        secret,
        otpauthUrl: totp.toString(),
        backupCodes,
      });
    },

    async confirmSetup(userId, code) {
      const user = await store.users.findById(userId);
      if (!user) {
        return identityFailure("NOT_FOUND", "User not found.");
      }

      const pending = await store.mfa.findPendingTotp(userId);
      if (!pending?.secret) {
        return identityFailure("NOT_FOUND", "No pending MFA setup found.");
      }

      if (!verifyTotpCode(user.email, pending.secret, code)) {
        return identityFailure("MFA_INVALID", "Invalid verification code.");
      }

      await store.mfa.verify(pending.id);

      await store.securityEvents.record({
        userId,
        type: SecurityEventType.MFA_ENABLED,
        severity: "INFO",
        title: "MFA enabled",
        description: "Two-factor authentication was enabled.",
      });

      await store.auditLogs.record({
        actorId: userId,
        action: AuditAction.UPDATE,
        resourceType: "mfa_credential",
        resourceId: pending.id,
        metadata: { enabled: true },
      });

      return identitySuccess(undefined);
    },

    async verify(userId, code) {
      const user = await store.users.findById(userId);
      if (!user) {
        return identityFailure("NOT_FOUND", "User not found.");
      }

      const totpCredential = await store.mfa.findActiveTotp(userId);
      if (totpCredential?.secret && verifyTotpCode(user.email, totpCredential.secret, code)) {
        return identitySuccess(true);
      }

      const backupCodes = await store.mfa.listBackupCodes(userId);
      for (const backup of backupCodes) {
        if (backup.secret && verifyBackupCode(code, backup.secret)) {
          await store.mfa.revoke(backup.id);
          return identitySuccess(true);
        }
      }

      return identitySuccess(false);
    },

    async disable(userId, code, context) {
      const verified = await this.verify(userId, code);
      if (!verified.success || !verified.data) {
        return identityFailure("MFA_INVALID", "Invalid verification code.");
      }

      await store.mfa.revokeAllForUser(userId);

      await store.securityEvents.record({
        userId,
        type: SecurityEventType.MFA_DISABLED,
        severity: "MEDIUM",
        title: "MFA disabled",
        description: "Two-factor authentication was disabled.",
        ipAddress: context.ipAddress,
      });

      await store.auditLogs.record({
        actorId: userId,
        action: AuditAction.DELETE,
        resourceType: "mfa_credential",
        resourceId: userId,
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
        platform: context.platform,
      });

      return identitySuccess(undefined);
    },

    async isEnabled(userId) {
      return store.mfa.isMfaEnabled(userId);
    },
  };
}
