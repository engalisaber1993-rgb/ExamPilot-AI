/**
 * Enterprise Identity Platform — persistence store interfaces.
 */

import type { PaginatedResult } from "./common";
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
  LoginAttemptRecord,
  MfaCredentialRecord,
  OrganizationMemberRecord,
  PasswordResetTokenRecord,
  RefreshTokenRecord,
  RegisterDeviceInput,
  SecurityEventRecord,
  CreateSecurityEventInput,
} from "./models";
import type {
  AuditLogQuery,
  DeviceQuery,
  LoginHistoryQuery,
  OrganizationQuery,
  SecurityEventQuery,
  SessionQuery,
} from "./queries";

export interface IUserRepository {
  findById(id: string): Promise<IdentityUser | null>;
  findByEmail(email: string): Promise<IdentityUser | null>;
  findByEmailWithPassword(email: string): Promise<(IdentityUser & { passwordHash: string | null }) | null>;
  create(input: CreateUserInput): Promise<IdentityUser>;
  updateLastLogin(userId: string): Promise<void>;
  setEmailVerified(userId: string, verifiedAt: Date): Promise<void>;
  updatePassword(userId: string, passwordHash: string): Promise<void>;
  deactivate(userId: string): Promise<void>;
}

export interface ISessionRepository {
  create(input: CreateSessionInput): Promise<AppSession>;
  findById(id: string): Promise<AppSession | null>;
  findByToken(sessionToken: string): Promise<AppSession | null>;
  list(query: SessionQuery): Promise<PaginatedResult<AppSession>>;
  touch(id: string): Promise<void>;
  revoke(id: string): Promise<void>;
  revokeAllForUser(userId: string, exceptSessionId?: string): Promise<number>;
}

export interface IDeviceRepository {
  register(input: RegisterDeviceInput): Promise<IdentityDevice>;
  findById(id: string): Promise<IdentityDevice | null>;
  findByFingerprint(userId: string, fingerprint: string): Promise<IdentityDevice | null>;
  list(query: DeviceQuery): Promise<PaginatedResult<IdentityDevice>>;
  updateLastSeen(id: string, ipAddress?: string | null): Promise<void>;
  setTrustLevel(id: string, trustLevel: IdentityDevice["trustLevel"]): Promise<void>;
  revoke(id: string): Promise<void>;
}

export interface ILoginHistoryRepository {
  record(input: CreateLoginAttemptInput): Promise<LoginAttemptRecord>;
  list(query: LoginHistoryQuery): Promise<PaginatedResult<LoginAttemptRecord>>;
}

export interface IAuditLogRepository {
  record(input: CreateAuditLogInput): Promise<AuditLogRecord>;
  list(query: AuditLogQuery): Promise<PaginatedResult<AuditLogRecord>>;
}

export interface ISecurityEventRepository {
  record(input: CreateSecurityEventInput): Promise<SecurityEventRecord>;
  list(query: SecurityEventQuery): Promise<PaginatedResult<SecurityEventRecord>>;
  resolve(id: string): Promise<SecurityEventRecord | null>;
}

export interface IRefreshTokenRepository {
  create(input: CreateRefreshTokenInput): Promise<RefreshTokenRecord>;
  findByHash(tokenHash: string): Promise<RefreshTokenRecord | null>;
  revoke(id: string, replacedById?: string): Promise<void>;
  revokeFamily(familyId: string): Promise<number>;
  revokeAllForUser(userId: string): Promise<number>;
}

export interface IPasswordResetTokenRepository {
  create(userId: string, tokenHash: string, expiresAt: Date, ipAddress?: string | null): Promise<PasswordResetTokenRecord>;
  findByHash(tokenHash: string): Promise<PasswordResetTokenRecord | null>;
  markUsed(id: string): Promise<void>;
  invalidateAllForUser(userId: string): Promise<number>;
}

export interface IEmailVerificationTokenRepository {
  create(userId: string, tokenHash: string, expiresAt: Date, ipAddress?: string | null): Promise<EmailVerificationTokenRecord>;
  findByHash(tokenHash: string): Promise<EmailVerificationTokenRecord | null>;
  markVerified(id: string): Promise<void>;
  invalidateAllForUser(userId: string): Promise<number>;
}

export interface IMfaRepository {
  create(input: CreateMfaCredentialInput): Promise<MfaCredentialRecord>;
  findActiveTotp(userId: string): Promise<MfaCredentialRecord | null>;
  findPendingTotp(userId: string): Promise<MfaCredentialRecord | null>;
  listBackupCodes(userId: string): Promise<MfaCredentialRecord[]>;
  verify(id: string): Promise<void>;
  revoke(id: string): Promise<void>;
  revokeAllForUser(userId: string): Promise<number>;
  isMfaEnabled(userId: string): Promise<boolean>;
}

export interface IOrganizationRepository {
  create(input: CreateOrganizationInput): Promise<IdentityOrganization>;
  findById(id: string): Promise<IdentityOrganization | null>;
  findBySlug(slug: string): Promise<IdentityOrganization | null>;
  list(query: OrganizationQuery): Promise<PaginatedResult<IdentityOrganization>>;
  addMember(input: AddOrganizationMemberInput): Promise<OrganizationMemberRecord>;
  listMembers(organizationId: string): Promise<OrganizationMemberRecord[]>;
  removeMember(organizationId: string, userId: string): Promise<boolean>;
  countMembers(organizationId: string): Promise<number>;
}

export interface IIdentityStore {
  users: IUserRepository;
  sessions: ISessionRepository;
  devices: IDeviceRepository;
  loginHistory: ILoginHistoryRepository;
  auditLogs: IAuditLogRepository;
  securityEvents: ISecurityEventRepository;
  refreshTokens: IRefreshTokenRepository;
  passwordResetTokens: IPasswordResetTokenRepository;
  emailVerificationTokens: IEmailVerificationTokenRepository;
  mfa: IMfaRepository;
  organizations: IOrganizationRepository;
}
