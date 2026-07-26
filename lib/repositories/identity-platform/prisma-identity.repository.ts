/**
 * Enterprise Identity Platform — Prisma-backed store implementation.
 */

import {
  AuditAction,
  DeviceTrustLevel,
  MfaType,
  OrganizationStatus,
  OrganizationType,
  Platform,
  Prisma,
  SecurityEventSeverity,
  type AuditLog,
  type Device,
  type EmailVerificationToken,
  type LoginAttempt,
  type MfaCredential,
  type Organization,
  type OrganizationMember,
  type PasswordResetToken,
  type RefreshToken,
  type SecurityEvent,
  type Session,
  type User,
} from "@/lib/generated/prisma";
import { prisma } from "@/lib/db/prisma";
import type {
  AddOrganizationMemberInput,
  AppSession,
  AuditLogRecord,
  CreateAuditLogInput,
  CreateLoginAttemptInput,
  CreateMfaCredentialInput,
  CreateOrganizationInput,
  CreateRefreshTokenInput,
  CreateSessionInput,
  CreateUserInput,
  EmailVerificationTokenRecord,
  IdentityDevice,
  IdentityOrganization,
  IdentityUser,
  IIdentityStore,
  LoginAttemptRecord,
  MfaCredentialRecord,
  OrganizationMemberRecord,
  PasswordResetTokenRecord,
  RefreshTokenRecord,
  RegisterDeviceInput,
  SecurityEventRecord,
  CreateSecurityEventInput,
} from "@/types/identity-platform";
import type {
  AuditLogQuery,
  DeviceQuery,
  LoginHistoryQuery,
  OrganizationQuery,
  SecurityEventQuery,
  SessionQuery,
} from "@/types/identity-platform";
import { paginate, parseJsonRecord, slugify } from "@/services/identity-platform/utils/identity.utils";

function mapUser(user: User): IdentityUser {
  return {
    id: user.id,
    email: user.email,
    emailVerified: user.emailVerified,
    name: user.name,
    image: user.image,
    isActive: user.isActive,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

function mapSession(session: Session): AppSession {
  return {
    id: session.id,
    sessionToken: session.sessionToken,
    userId: session.userId,
    expires: session.expires,
    ipAddress: session.ipAddress,
    userAgent: session.userAgent,
    platform: session.platform,
    deviceId: session.deviceId,
    lastActiveAt: session.lastActiveAt,
    revokedAt: session.revokedAt,
    createdAt: session.createdAt,
  };
}

function mapDevice(device: Device): IdentityDevice {
  return {
    id: device.id,
    userId: device.userId,
    platform: device.platform,
    deviceName: device.deviceName,
    deviceModel: device.deviceModel,
    osVersion: device.osVersion,
    appVersion: device.appVersion,
    trustLevel: device.trustLevel,
    fingerprint: device.fingerprint,
    lastSeenAt: device.lastSeenAt,
    lastIpAddress: device.lastIpAddress,
    revokedAt: device.revokedAt,
    createdAt: device.createdAt,
  };
}

function mapLoginAttempt(attempt: LoginAttempt): LoginAttemptRecord {
  return {
    id: attempt.id,
    email: attempt.email,
    userId: attempt.userId,
    ipAddress: attempt.ipAddress,
    userAgent: attempt.userAgent,
    platform: attempt.platform,
    success: attempt.success,
    failureReason: attempt.failureReason,
    attemptedAt: attempt.attemptedAt,
  };
}

function mapAuditLog(log: AuditLog): AuditLogRecord {
  return {
    id: log.id,
    actorId: log.actorId,
    action: log.action,
    resourceType: log.resourceType,
    resourceId: log.resourceId,
    organizationId: log.organizationId,
    ipAddress: log.ipAddress,
    userAgent: log.userAgent,
    platform: log.platform,
    changes: parseJsonRecord(log.changes),
    metadata: parseJsonRecord(log.metadata),
    createdAt: log.createdAt,
  };
}

function mapSecurityEvent(event: SecurityEvent): SecurityEventRecord {
  return {
    id: event.id,
    userId: event.userId,
    type: event.type,
    severity: event.severity,
    title: event.title,
    description: event.description,
    ipAddress: event.ipAddress,
    deviceId: event.deviceId,
    resolvedAt: event.resolvedAt,
    metadata: parseJsonRecord(event.metadata),
    createdAt: event.createdAt,
  };
}

function mapRefreshToken(token: RefreshToken): RefreshTokenRecord {
  return {
    id: token.id,
    userId: token.userId,
    tokenHash: token.tokenHash,
    familyId: token.familyId,
    sessionId: token.sessionId,
    expiresAt: token.expiresAt,
    revokedAt: token.revokedAt,
    replacedById: token.replacedById,
    ipAddress: token.ipAddress,
    userAgent: token.userAgent,
    createdAt: token.createdAt,
  };
}

function mapPasswordResetToken(token: PasswordResetToken): PasswordResetTokenRecord {
  return {
    id: token.id,
    userId: token.userId,
    tokenHash: token.tokenHash,
    expiresAt: token.expiresAt,
    usedAt: token.usedAt,
    ipAddress: token.ipAddress,
    createdAt: token.createdAt,
  };
}

function mapEmailVerificationToken(token: EmailVerificationToken): EmailVerificationTokenRecord {
  return {
    id: token.id,
    userId: token.userId,
    tokenHash: token.tokenHash,
    expiresAt: token.expiresAt,
    verifiedAt: token.verifiedAt,
    ipAddress: token.ipAddress,
    createdAt: token.createdAt,
  };
}

function mapMfaCredential(credential: MfaCredential): MfaCredentialRecord {
  return {
    id: credential.id,
    userId: credential.userId,
    type: credential.type,
    secret: credential.secret,
    label: credential.label,
    isPrimary: credential.isPrimary,
    verifiedAt: credential.verifiedAt,
    revokedAt: credential.revokedAt,
    createdAt: credential.createdAt,
  };
}

function mapOrganization(org: Organization): IdentityOrganization {
  return {
    id: org.id,
    name: org.name,
    slug: org.slug,
    type: org.type,
    status: org.status,
    logoUrl: org.logoUrl,
    website: org.website,
    billingEmail: org.billingEmail,
    maxSeats: org.maxSeats,
    isActive: org.isActive,
    createdAt: org.createdAt,
    updatedAt: org.updatedAt,
  };
}

function mapOrganizationMember(member: OrganizationMember): OrganizationMemberRecord {
  return {
    id: member.id,
    organizationId: member.organizationId,
    userId: member.userId,
    roleId: member.roleId,
    title: member.title,
    department: member.department,
    isPrimary: member.isPrimary,
    joinedAt: member.joinedAt,
  };
}

const userRepository = {
  async findById(id: string): Promise<IdentityUser | null> {
    const user = await prisma.user.findUnique({ where: { id } });
    return user ? mapUser(user) : null;
  },

  async findByEmail(email: string): Promise<IdentityUser | null> {
    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    return user ? mapUser(user) : null;
  },

  async findByEmailWithPassword(email: string) {
    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!user) {
      return null;
    }
    return { ...mapUser(user), passwordHash: user.passwordHash };
  },

  async create(input: CreateUserInput): Promise<IdentityUser> {
    const user = await prisma.user.create({
      data: {
        email: input.email.toLowerCase(),
        name: input.name,
        passwordHash: input.passwordHash,
        emailVerified: input.emailVerified,
      },
    });
    return mapUser(user);
  },

  async updateLastLogin(userId: string): Promise<void> {
    await prisma.user.update({
      where: { id: userId },
      data: { lastLoginAt: new Date() },
    });
  },

  async setEmailVerified(userId: string, verifiedAt: Date): Promise<void> {
    await prisma.user.update({
      where: { id: userId },
      data: { emailVerified: verifiedAt },
    });
  },

  async updatePassword(userId: string, passwordHash: string): Promise<void> {
    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });
  },

  async deactivate(userId: string): Promise<void> {
    await prisma.user.update({
      where: { id: userId },
      data: { isActive: false },
    });
  },
};

const sessionRepository = {
  async create(input: CreateSessionInput): Promise<AppSession> {
    const session = await prisma.session.create({
      data: {
        userId: input.userId,
        sessionToken: input.sessionToken,
        expires: input.expires,
        ipAddress: input.ipAddress ?? null,
        userAgent: input.userAgent ?? null,
        platform: input.platform ?? Platform.WEB,
        deviceId: input.deviceId ?? null,
      },
    });
    return mapSession(session);
  },

  async findById(id: string): Promise<AppSession | null> {
    const session = await prisma.session.findUnique({ where: { id } });
    return session ? mapSession(session) : null;
  },

  async findByToken(sessionToken: string): Promise<AppSession | null> {
    const session = await prisma.session.findUnique({ where: { sessionToken } });
    return session ? mapSession(session) : null;
  },

  async list(query: SessionQuery) {
    const sessions = await prisma.session.findMany({
      where: {
        userId: query.userId,
        ...(query.activeOnly
          ? { revokedAt: null, expires: { gt: new Date() } }
          : {}),
      },
      orderBy: { lastActiveAt: "desc" },
    });
    return paginate(sessions.map(mapSession), query.page, query.pageSize);
  },

  async touch(id: string): Promise<void> {
    await prisma.session.update({
      where: { id },
      data: { lastActiveAt: new Date() },
    });
  },

  async revoke(id: string): Promise<void> {
    await prisma.session.update({
      where: { id },
      data: { revokedAt: new Date() },
    });
  },

  async revokeAllForUser(userId: string, exceptSessionId?: string): Promise<number> {
    const result = await prisma.session.updateMany({
      where: {
        userId,
        revokedAt: null,
        ...(exceptSessionId ? { id: { not: exceptSessionId } } : {}),
      },
      data: { revokedAt: new Date() },
    });
    return result.count;
  },
};

const deviceRepository = {
  async register(input: RegisterDeviceInput): Promise<IdentityDevice> {
    if (input.fingerprint) {
      const existing = await prisma.device.findFirst({
        where: {
          userId: input.userId,
          fingerprint: input.fingerprint,
          deletedAt: null,
        },
      });
      if (existing) {
        const updated = await prisma.device.update({
          where: { id: existing.id },
          data: {
            lastSeenAt: new Date(),
            lastIpAddress: input.ipAddress ?? existing.lastIpAddress,
            deviceName: input.deviceName ?? existing.deviceName,
            deviceModel: input.deviceModel ?? existing.deviceModel,
            osVersion: input.osVersion ?? existing.osVersion,
            appVersion: input.appVersion ?? existing.appVersion,
          },
        });
        return mapDevice(updated);
      }
    }

    const device = await prisma.device.create({
      data: {
        userId: input.userId,
        platform: input.platform,
        deviceName: input.deviceName ?? null,
        deviceModel: input.deviceModel ?? null,
        osVersion: input.osVersion ?? null,
        appVersion: input.appVersion ?? null,
        fingerprint: input.fingerprint ?? null,
        lastIpAddress: input.ipAddress ?? null,
      },
    });
    return mapDevice(device);
  },

  async findById(id: string): Promise<IdentityDevice | null> {
    const device = await prisma.device.findFirst({
      where: { id, deletedAt: null },
    });
    return device ? mapDevice(device) : null;
  },

  async findByFingerprint(userId: string, fingerprint: string): Promise<IdentityDevice | null> {
    const device = await prisma.device.findFirst({
      where: { userId, fingerprint, deletedAt: null },
    });
    return device ? mapDevice(device) : null;
  },

  async list(query: DeviceQuery) {
    const devices = await prisma.device.findMany({
      where: {
        userId: query.userId,
        deletedAt: null,
        ...(query.includeRevoked ? {} : { revokedAt: null }),
      },
      orderBy: { lastSeenAt: "desc" },
    });
    return paginate(devices.map(mapDevice), query.page, query.pageSize);
  },

  async updateLastSeen(id: string, ipAddress?: string | null): Promise<void> {
    await prisma.device.update({
      where: { id },
      data: {
        lastSeenAt: new Date(),
        ...(ipAddress !== undefined ? { lastIpAddress: ipAddress } : {}),
      },
    });
  },

  async setTrustLevel(id: string, trustLevel: DeviceTrustLevel): Promise<void> {
    await prisma.device.update({
      where: { id },
      data: { trustLevel },
    });
  },

  async revoke(id: string): Promise<void> {
    await prisma.device.update({
      where: { id },
      data: {
        revokedAt: new Date(),
        trustLevel: DeviceTrustLevel.REVOKED,
      },
    });
  },
};

const loginHistoryRepository = {
  async record(input: CreateLoginAttemptInput): Promise<LoginAttemptRecord> {
    const attempt = await prisma.loginAttempt.create({
      data: {
        email: input.email.toLowerCase(),
        userId: input.userId ?? null,
        ipAddress: input.ipAddress ?? null,
        userAgent: input.userAgent ?? null,
        platform: input.platform ?? Platform.WEB,
        success: input.success,
        failureReason: input.failureReason ?? null,
      },
    });
    return mapLoginAttempt(attempt);
  },

  async list(query: LoginHistoryQuery) {
    const attempts = await prisma.loginAttempt.findMany({
      where: {
        ...(query.userId ? { userId: query.userId } : {}),
        ...(query.email ? { email: query.email.toLowerCase() } : {}),
        ...(query.success !== undefined ? { success: query.success } : {}),
      },
      orderBy: { attemptedAt: "desc" },
      take: 500,
    });
    return paginate(attempts.map(mapLoginAttempt), query.page, query.pageSize);
  },
};

const auditLogRepository = {
  async record(input: CreateAuditLogInput): Promise<AuditLogRecord> {
    const log = await prisma.auditLog.create({
      data: {
        actorId: input.actorId ?? null,
        action: input.action,
        resourceType: input.resourceType,
        resourceId: input.resourceId ?? null,
        organizationId: input.organizationId ?? null,
        ipAddress: input.ipAddress ?? null,
        userAgent: input.userAgent ?? null,
        platform: input.platform ?? Platform.WEB,
        changes: input.changes as Prisma.InputJsonValue | undefined,
        metadata: input.metadata as Prisma.InputJsonValue | undefined,
      },
    });
    return mapAuditLog(log);
  },

  async list(query: AuditLogQuery) {
    const logs = await prisma.auditLog.findMany({
      where: {
        ...(query.actorId ? { actorId: query.actorId } : {}),
        ...(query.organizationId ? { organizationId: query.organizationId } : {}),
        ...(query.resourceType ? { resourceType: query.resourceType } : {}),
        ...(query.action ? { action: query.action as AuditAction } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 500,
    });
    return paginate(logs.map(mapAuditLog), query.page, query.pageSize);
  },
};

const securityEventRepository = {
  async record(input: CreateSecurityEventInput): Promise<SecurityEventRecord> {
    const event = await prisma.securityEvent.create({
      data: {
        userId: input.userId ?? null,
        type: input.type,
        severity: input.severity ?? SecurityEventSeverity.INFO,
        title: input.title,
        description: input.description ?? null,
        ipAddress: input.ipAddress ?? null,
        deviceId: input.deviceId ?? null,
        metadata: input.metadata as Prisma.InputJsonValue | undefined,
      },
    });
    return mapSecurityEvent(event);
  },

  async list(query: SecurityEventQuery) {
    const events = await prisma.securityEvent.findMany({
      where: {
        ...(query.userId ? { userId: query.userId } : {}),
        ...(query.type ? { type: query.type as SecurityEventRecord["type"] } : {}),
        ...(query.severity
          ? { severity: query.severity as SecurityEventRecord["severity"] }
          : {}),
        ...(query.unresolvedOnly ? { resolvedAt: null } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 500,
    });
    return paginate(events.map(mapSecurityEvent), query.page, query.pageSize);
  },

  async resolve(id: string): Promise<SecurityEventRecord | null> {
    try {
      const event = await prisma.securityEvent.update({
        where: { id },
        data: { resolvedAt: new Date() },
      });
      return mapSecurityEvent(event);
    } catch {
      return null;
    }
  },
};

const refreshTokenRepository = {
  async create(input: CreateRefreshTokenInput): Promise<RefreshTokenRecord> {
    const token = await prisma.refreshToken.create({ data: input });
    return mapRefreshToken(token);
  },

  async findByHash(tokenHash: string): Promise<RefreshTokenRecord | null> {
    const token = await prisma.refreshToken.findUnique({ where: { tokenHash } });
    return token ? mapRefreshToken(token) : null;
  },

  async revoke(id: string, replacedById?: string): Promise<void> {
    await prisma.refreshToken.update({
      where: { id },
      data: {
        revokedAt: new Date(),
        ...(replacedById ? { replacedById } : {}),
      },
    });
  },

  async revokeFamily(familyId: string): Promise<number> {
    const result = await prisma.refreshToken.updateMany({
      where: { familyId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return result.count;
  },

  async revokeAllForUser(userId: string): Promise<number> {
    const result = await prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return result.count;
  },
};

const passwordResetTokenRepository = {
  async create(
    userId: string,
    tokenHash: string,
    expiresAt: Date,
    ipAddress?: string | null
  ): Promise<PasswordResetTokenRecord> {
    const token = await prisma.passwordResetToken.create({
      data: { userId, tokenHash, expiresAt, ipAddress: ipAddress ?? null },
    });
    return mapPasswordResetToken(token);
  },

  async findByHash(tokenHash: string): Promise<PasswordResetTokenRecord | null> {
    const token = await prisma.passwordResetToken.findUnique({ where: { tokenHash } });
    return token ? mapPasswordResetToken(token) : null;
  },

  async markUsed(id: string): Promise<void> {
    await prisma.passwordResetToken.update({
      where: { id },
      data: { usedAt: new Date() },
    });
  },

  async invalidateAllForUser(userId: string): Promise<number> {
    const result = await prisma.passwordResetToken.updateMany({
      where: { userId, usedAt: null },
      data: { usedAt: new Date() },
    });
    return result.count;
  },
};

const emailVerificationTokenRepository = {
  async create(
    userId: string,
    tokenHash: string,
    expiresAt: Date,
    ipAddress?: string | null
  ): Promise<EmailVerificationTokenRecord> {
    const token = await prisma.emailVerificationToken.create({
      data: { userId, tokenHash, expiresAt, ipAddress: ipAddress ?? null },
    });
    return mapEmailVerificationToken(token);
  },

  async findByHash(tokenHash: string): Promise<EmailVerificationTokenRecord | null> {
    const token = await prisma.emailVerificationToken.findUnique({ where: { tokenHash } });
    return token ? mapEmailVerificationToken(token) : null;
  },

  async markVerified(id: string): Promise<void> {
    await prisma.emailVerificationToken.update({
      where: { id },
      data: { verifiedAt: new Date() },
    });
  },

  async invalidateAllForUser(userId: string): Promise<number> {
    const result = await prisma.emailVerificationToken.updateMany({
      where: { userId, verifiedAt: null },
      data: { verifiedAt: new Date() },
    });
    return result.count;
  },
};

const mfaRepository = {
  async create(input: CreateMfaCredentialInput): Promise<MfaCredentialRecord> {
    const credential = await prisma.mfaCredential.create({
      data: {
        userId: input.userId,
        type: input.type,
        secret: input.secret ?? null,
        label: input.label ?? null,
        isPrimary: input.isPrimary ?? false,
      },
    });
    return mapMfaCredential(credential);
  },

  async findActiveTotp(userId: string): Promise<MfaCredentialRecord | null> {
    const credential = await prisma.mfaCredential.findFirst({
      where: {
        userId,
        type: MfaType.TOTP,
        revokedAt: null,
        verifiedAt: { not: null },
      },
    });
    return credential ? mapMfaCredential(credential) : null;
  },

  async findPendingTotp(userId: string): Promise<MfaCredentialRecord | null> {
    const credential = await prisma.mfaCredential.findFirst({
      where: {
        userId,
        type: MfaType.TOTP,
        revokedAt: null,
        verifiedAt: null,
      },
    });
    return credential ? mapMfaCredential(credential) : null;
  },

  async listBackupCodes(userId: string): Promise<MfaCredentialRecord[]> {
    const credentials = await prisma.mfaCredential.findMany({
      where: {
        userId,
        type: MfaType.BACKUP_CODE,
        revokedAt: null,
      },
    });
    return credentials.map(mapMfaCredential);
  },

  async verify(id: string): Promise<void> {
    await prisma.mfaCredential.update({
      where: { id },
      data: { verifiedAt: new Date(), isPrimary: true },
    });
  },

  async revoke(id: string): Promise<void> {
    await prisma.mfaCredential.update({
      where: { id },
      data: { revokedAt: new Date() },
    });
  },

  async revokeAllForUser(userId: string): Promise<number> {
    const result = await prisma.mfaCredential.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return result.count;
  },

  async isMfaEnabled(userId: string): Promise<boolean> {
    const count = await prisma.mfaCredential.count({
      where: {
        userId,
        type: MfaType.TOTP,
        revokedAt: null,
        verifiedAt: { not: null },
      },
    });
    return count > 0;
  },
};

const organizationRepository = {
  async create(input: CreateOrganizationInput): Promise<IdentityOrganization> {
    const org = await prisma.$transaction(async (tx) => {
      const created = await tx.organization.create({
        data: {
          name: input.name,
          slug: input.slug ?? slugify(input.name),
          type: input.type ?? OrganizationType.ENTERPRISE,
          billingEmail: input.billingEmail ?? null,
          maxSeats: input.maxSeats ?? null,
        },
      });

      const orgAdminRole = await tx.role.findFirst({
        where: { slug: "org_admin", organizationId: null },
      });

      await tx.organizationMember.create({
        data: {
          organizationId: created.id,
          userId: input.ownerUserId,
          roleId: orgAdminRole?.id ?? null,
          isPrimary: true,
        },
      });

      if (orgAdminRole) {
        await tx.userRole.upsert({
          where: {
            userId_roleId: {
              userId: input.ownerUserId,
              roleId: orgAdminRole.id,
            },
          },
          create: {
            userId: input.ownerUserId,
            roleId: orgAdminRole.id,
            organizationId: created.id,
          },
          update: {
            organizationId: created.id,
          },
        });
      }

      return created;
    });

    return mapOrganization(org);
  },

  async findById(id: string): Promise<IdentityOrganization | null> {
    const org = await prisma.organization.findFirst({
      where: { id, deletedAt: null },
    });
    return org ? mapOrganization(org) : null;
  },

  async findBySlug(slug: string): Promise<IdentityOrganization | null> {
    const org = await prisma.organization.findFirst({
      where: { slug, deletedAt: null },
    });
    return org ? mapOrganization(org) : null;
  },

  async list(query: OrganizationQuery) {
    const organizations = await prisma.organization.findMany({
      where: {
        deletedAt: null,
        ...(query.status ? { status: query.status as OrganizationStatus } : {}),
        ...(query.userId
          ? {
              members: {
                some: {
                  userId: query.userId,
                  deletedAt: null,
                  leftAt: null,
                },
              },
            }
          : {}),
      },
      orderBy: { createdAt: "desc" },
    });
    return paginate(organizations.map(mapOrganization), query.page, query.pageSize);
  },

  async addMember(input: AddOrganizationMemberInput): Promise<OrganizationMemberRecord> {
    const role = input.roleSlug
      ? await prisma.role.findFirst({
          where: { slug: input.roleSlug, organizationId: null },
        })
      : null;

    const member = await prisma.organizationMember.create({
      data: {
        organizationId: input.organizationId,
        userId: input.userId,
        roleId: role?.id ?? null,
        title: input.title ?? null,
        department: input.department ?? null,
      },
    });
    return mapOrganizationMember(member);
  },

  async listMembers(organizationId: string): Promise<OrganizationMemberRecord[]> {
    const members = await prisma.organizationMember.findMany({
      where: { organizationId, deletedAt: null, leftAt: null },
    });
    return members.map(mapOrganizationMember);
  },

  async removeMember(organizationId: string, userId: string): Promise<boolean> {
    try {
      await prisma.organizationMember.update({
        where: { organizationId_userId: { organizationId, userId } },
        data: { leftAt: new Date() },
      });
      return true;
    } catch {
      return false;
    }
  },

  async countMembers(organizationId: string): Promise<number> {
    return prisma.organizationMember.count({
      where: { organizationId, deletedAt: null, leftAt: null },
    });
  },
};

export const prismaIdentityStore: IIdentityStore = {
  users: userRepository,
  sessions: sessionRepository,
  devices: deviceRepository,
  loginHistory: loginHistoryRepository,
  auditLogs: auditLogRepository,
  securityEvents: securityEventRepository,
  refreshTokens: refreshTokenRepository,
  passwordResetTokens: passwordResetTokenRepository,
  emailVerificationTokens: emailVerificationTokenRepository,
  mfa: mfaRepository,
  organizations: organizationRepository,
};
