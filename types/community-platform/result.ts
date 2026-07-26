/**
 * Enterprise Learning Community Platform — service result types.
 */

/** Generic service result discriminated union. */
export type CommunityServiceResult<T> =
  | { success: true; data: T }
  | { success: false; error: CommunityServiceError };

/** Standard service error. */
export type CommunityServiceError = {
  code: string;
  message: string;
  details?: Record<string, unknown>;
};

/** Common error codes across community services. */
export const CommunityErrorCode = {
  NOT_FOUND: "NOT_FOUND",
  VALIDATION_FAILED: "VALIDATION_FAILED",
  DUPLICATE: "DUPLICATE",
  UNAUTHORIZED: "UNAUTHORIZED",
  FORBIDDEN: "FORBIDDEN",
  ALREADY_FOLLOWING: "ALREADY_FOLLOWING",
  NOT_FOLLOWING: "NOT_FOLLOWING",
  ALREADY_MEMBER: "ALREADY_MEMBER",
  NOT_MEMBER: "NOT_MEMBER",
  CONTENT_MODERATED: "CONTENT_MODERATED",
  MODERATION_REQUIRED: "MODERATION_REQUIRED",
  VERIFICATION_REQUIRED: "VERIFICATION_REQUIRED",
  REPUTATION_TOO_LOW: "REPUTATION_TOO_LOW",
  ALREADY_VOTED: "ALREADY_VOTED",
  CANNOT_VOTE_OWN: "CANNOT_VOTE_OWN",
  STORE_ERROR: "STORE_ERROR",
  ADAPTER_ERROR: "ADAPTER_ERROR",
  NOT_IMPLEMENTED: "NOT_IMPLEMENTED",
} as const;

export type CommunityErrorCode =
  (typeof CommunityErrorCode)[keyof typeof CommunityErrorCode];
