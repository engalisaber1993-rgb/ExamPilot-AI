/**
 * Enterprise Identity Platform — query types.
 */

export type PaginationQuery = {
  page?: number;
  pageSize?: number;
};

export type SessionQuery = PaginationQuery & {
  userId: string;
  activeOnly?: boolean;
};

export type DeviceQuery = PaginationQuery & {
  userId: string;
  includeRevoked?: boolean;
};

export type LoginHistoryQuery = PaginationQuery & {
  userId?: string;
  email?: string;
  success?: boolean;
};

export type AuditLogQuery = PaginationQuery & {
  actorId?: string;
  organizationId?: string;
  resourceType?: string;
  action?: string;
};

export type SecurityEventQuery = PaginationQuery & {
  userId?: string;
  type?: string;
  severity?: string;
  unresolvedOnly?: boolean;
};

export type OrganizationQuery = PaginationQuery & {
  userId?: string;
  status?: string;
};
