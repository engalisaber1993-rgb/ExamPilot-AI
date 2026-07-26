/**
 * Enterprise Identity Platform — shared types.
 */

export type PaginatedResult<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export type RequestContext = {
  ipAddress: string | null;
  userAgent: string | null;
  platform: import("@/lib/generated/prisma").Platform;
};

export type TokenPair = {
  accessToken: string;
  refreshToken: string;
  expiresAt: Date;
  sessionId: string;
  refreshTokenId: string;
};
