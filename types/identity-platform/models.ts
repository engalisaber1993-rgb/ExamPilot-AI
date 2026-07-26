/**
 * Enterprise Identity Platform — domain models.
 */

import type {
  AuditAction,
  DeviceTrustLevel,
  MfaType,
  OrganizationStatus,
  OrganizationType,
  Platform,
  SecurityEventSeverity,
  SecurityEventType,
} from "@/lib/generated/prisma";

export type IdentityUser = {
  id: string;
  email: string;
  emailVerified: Date | null;
  name: string | null;
  image: string | null;
  isActive: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

export type CreateUserInput = {
  email: string;
  name: string;
  passwordHash?: string;
  emailVerified?: Date;
};

export type AppSession = {
  id: string;
  sessionToken: string;
  userId: string;
  expires: Date;
  ipAddress: string | null;
  userAgent: string | null;
  platform: Platform;
  deviceId: string | null;
  lastActiveAt: Date;
  revokedAt: Date | null;
  createdAt: Date;
};

export type CreateSessionInput = {
  userId: string;
  sessionToken: string;
  expires: Date;
  ipAddress?: string | null;
  userAgent?: string | null;
  platform?: Platform;
  deviceId?: string | null;
};

export type IdentityDevice = {
  id: string;
  userId: string;
  platform: Platform;
  deviceName: string | null;
  deviceModel: string | null;
  osVersion: string | null;
  appVersion: string | null;
  trustLevel: DeviceTrustLevel;
  fingerprint: string | null;
  lastSeenAt: Date;
  lastIpAddress: string | null;
  revokedAt: Date | null;
  createdAt: Date;
};

export type RegisterDeviceInput = {
  userId: string;
  platform: Platform;
  deviceName?: string | null;
  deviceModel?: string | null;
  osVersion?: string | null;
  appVersion?: string | null;
  fingerprint?: string | null;
  ipAddress?: string | null;
};

export type LoginAttemptRecord = {
  id: string;
  email: string;
  userId: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  platform: Platform;
  success: boolean;
  failureReason: string | null;
  attemptedAt: Date;
};

export type CreateLoginAttemptInput = {
  email: string;
  userId?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  platform?: Platform;
  success: boolean;
  failureReason?: string | null;
};

export type AuditLogRecord = {
  id: string;
  actorId: string | null;
  action: AuditAction;
  resourceType: string;
  resourceId: string | null;
  organizationId: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  platform: Platform;
  changes: Record<string, unknown> | null;
  metadata: Record<string, unknown> | null;
  createdAt: Date;
};

export type CreateAuditLogInput = {
  actorId?: string | null;
  action: AuditAction;
  resourceType: string;
  resourceId?: string | null;
  organizationId?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  platform?: Platform;
  changes?: Record<string, unknown> | null;
  metadata?: Record<string, unknown> | null;
};

export type SecurityEventRecord = {
  id: string;
  userId: string | null;
  type: SecurityEventType;
  severity: SecurityEventSeverity;
  title: string;
  description: string | null;
  ipAddress: string | null;
  deviceId: string | null;
  resolvedAt: Date | null;
  metadata: Record<string, unknown> | null;
  createdAt: Date;
};

export type CreateSecurityEventInput = {
  userId?: string | null;
  type: SecurityEventType;
  severity?: SecurityEventSeverity;
  title: string;
  description?: string | null;
  ipAddress?: string | null;
  deviceId?: string | null;
  metadata?: Record<string, unknown> | null;
};

export type RefreshTokenRecord = {
  id: string;
  userId: string;
  tokenHash: string;
  familyId: string;
  sessionId: string | null;
  expiresAt: Date;
  revokedAt: Date | null;
  replacedById: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: Date;
};

export type CreateRefreshTokenInput = {
  userId: string;
  tokenHash: string;
  familyId: string;
  sessionId?: string | null;
  expiresAt: Date;
  ipAddress?: string | null;
  userAgent?: string | null;
};

export type PasswordResetTokenRecord = {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  usedAt: Date | null;
  ipAddress: string | null;
  createdAt: Date;
};

export type EmailVerificationTokenRecord = {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  verifiedAt: Date | null;
  ipAddress: string | null;
  createdAt: Date;
};

export type MfaCredentialRecord = {
  id: string;
  userId: string;
  type: MfaType;
  secret: string | null;
  label: string | null;
  isPrimary: boolean;
  verifiedAt: Date | null;
  revokedAt: Date | null;
  createdAt: Date;
};

export type CreateMfaCredentialInput = {
  userId: string;
  type: MfaType;
  secret?: string | null;
  label?: string | null;
  isPrimary?: boolean;
};

export type IdentityOrganization = {
  id: string;
  name: string;
  slug: string;
  type: OrganizationType;
  status: OrganizationStatus;
  logoUrl: string | null;
  website: string | null;
  billingEmail: string | null;
  maxSeats: number | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type CreateOrganizationInput = {
  name: string;
  slug?: string;
  type?: OrganizationType;
  billingEmail?: string | null;
  maxSeats?: number | null;
  ownerUserId: string;
};

export type OrganizationMemberRecord = {
  id: string;
  organizationId: string;
  userId: string;
  roleId: string | null;
  title: string | null;
  department: string | null;
  isPrimary: boolean;
  joinedAt: Date;
};

export type AddOrganizationMemberInput = {
  organizationId: string;
  userId: string;
  roleSlug?: string;
  title?: string | null;
  department?: string | null;
};

export type MfaSetupPayload = {
  secret: string;
  otpauthUrl: string;
  backupCodes: string[];
};

export type EmailMessage = {
  to: string;
  subject: string;
  html: string;
  text?: string;
};
