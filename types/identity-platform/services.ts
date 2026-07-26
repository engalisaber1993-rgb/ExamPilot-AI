/**
 * Enterprise Identity Platform — service interface contracts.
 */

import type { PaginatedResult, RequestContext, TokenPair } from "./common";
import type {
  AppSession,
  AuditLogRecord,
  CreateAuditLogInput,
  CreateSecurityEventInput,
  IdentityDevice,
  IdentityOrganization,
  IdentityUser,
  LoginAttemptRecord,
  MfaSetupPayload,
  OrganizationMemberRecord,
  SecurityEventRecord,
} from "./models";
import type {
  AuditLogQuery,
  DeviceQuery,
  LoginHistoryQuery,
  OrganizationQuery,
  SecurityEventQuery,
  SessionQuery,
} from "./queries";
import type { IdentityResult } from "./result";
import type { IIdentityStore } from "./store";

export type IdentityPlatformDependencies = {
  store?: IIdentityStore;
};

export interface ISessionManagementService {
  createSession(
    userId: string,
    context: RequestContext,
    options?: { deviceId?: string | null; expiresInDays?: number }
  ): Promise<IdentityResult<AppSession>>;
  listSessions(query: SessionQuery): Promise<IdentityResult<PaginatedResult<AppSession>>>;
  revokeSession(sessionId: string, actorId: string): Promise<IdentityResult<void>>;
  revokeAllSessions(userId: string, exceptSessionId?: string): Promise<IdentityResult<number>>;
  touchSession(sessionId: string): Promise<void>;
}

export interface IRefreshTokenService {
  issueTokenPair(
    userId: string,
    sessionId: string,
    context: RequestContext
  ): Promise<IdentityResult<TokenPair>>;
  rotate(refreshToken: string, context: RequestContext): Promise<IdentityResult<TokenPair>>;
  revokeAllForUser(userId: string): Promise<IdentityResult<number>>;
}

export interface IDeviceManagementService {
  registerOrUpdate(userId: string, context: RequestContext, fingerprint?: string): Promise<IdentityResult<IdentityDevice>>;
  listDevices(query: DeviceQuery): Promise<IdentityResult<PaginatedResult<IdentityDevice>>>;
  trustDevice(deviceId: string, actorId: string): Promise<IdentityResult<IdentityDevice>>;
  revokeDevice(deviceId: string, actorId: string): Promise<IdentityResult<void>>;
}

export interface ILoginHistoryService {
  recordSuccess(email: string, userId: string, context: RequestContext): Promise<void>;
  recordFailure(email: string, context: RequestContext, reason: string, userId?: string): Promise<void>;
  list(query: LoginHistoryQuery): Promise<IdentityResult<PaginatedResult<LoginAttemptRecord>>>;
}

export interface IAuditLogService {
  record(input: CreateAuditLogInput & { context?: RequestContext }): Promise<AuditLogRecord>;
  list(query: AuditLogQuery): Promise<IdentityResult<PaginatedResult<AuditLogRecord>>>;
}

export interface ISecurityEventService {
  record(input: CreateSecurityEventInput & { context?: RequestContext }): Promise<SecurityEventRecord>;
  list(query: SecurityEventQuery): Promise<IdentityResult<PaginatedResult<SecurityEventRecord>>>;
  resolve(eventId: string, actorId: string): Promise<IdentityResult<SecurityEventRecord>>;
}

export interface IPasswordResetService {
  requestReset(email: string, context: RequestContext): Promise<IdentityResult<{ message: string }>>;
  confirmReset(token: string, newPassword: string, context: RequestContext): Promise<IdentityResult<void>>;
}

export interface IEmailVerificationService {
  sendVerification(userId: string, context: RequestContext): Promise<IdentityResult<{ message: string }>>;
  verify(token: string, context: RequestContext): Promise<IdentityResult<void>>;
}

export interface IMfaService {
  setup(userId: string): Promise<IdentityResult<MfaSetupPayload>>;
  confirmSetup(userId: string, code: string): Promise<IdentityResult<void>>;
  verify(userId: string, code: string): Promise<IdentityResult<boolean>>;
  disable(userId: string, code: string, context: RequestContext): Promise<IdentityResult<void>>;
  isEnabled(userId: string): Promise<boolean>;
}

export interface IOrganizationService {
  create(
    input: Omit<Parameters<IIdentityStore["organizations"]["create"]>[0], "ownerUserId"> & { ownerUserId: string },
    context: RequestContext
  ): Promise<IdentityResult<IdentityOrganization>>;
  getById(id: string): Promise<IdentityResult<IdentityOrganization>>;
  list(query: OrganizationQuery): Promise<IdentityResult<PaginatedResult<IdentityOrganization>>>;
  addMember(
    organizationId: string,
    userId: string,
    roleSlug: string,
    context: RequestContext
  ): Promise<IdentityResult<OrganizationMemberRecord>>;
  removeMember(organizationId: string, userId: string, context: RequestContext): Promise<IdentityResult<void>>;
}

export interface IIdentityPlatformService {
  sessions: ISessionManagementService;
  refreshTokens: IRefreshTokenService;
  devices: IDeviceManagementService;
  loginHistory: ILoginHistoryService;
  auditLogs: IAuditLogService;
  securityEvents: ISecurityEventService;
  passwordReset: IPasswordResetService;
  emailVerification: IEmailVerificationService;
  mfa: IMfaService;
  organizations: IOrganizationService;
  store: IIdentityStore;
}
