/**
 * Enterprise Identity Platform — result types.
 */

export type IdentityErrorCode =
  | "NOT_FOUND"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "VALIDATION_ERROR"
  | "TOKEN_EXPIRED"
  | "TOKEN_INVALID"
  | "TOKEN_REUSED"
  | "MFA_REQUIRED"
  | "MFA_INVALID"
  | "MFA_ALREADY_ENABLED"
  | "EMAIL_NOT_VERIFIED"
  | "EMAIL_EXISTS"
  | "WEAK_PASSWORD"
  | "ORG_NOT_FOUND"
  | "ORG_SEAT_LIMIT"
  | "SESSION_REVOKED"
  | "DEVICE_REVOKED"
  | "INTERNAL_ERROR";

export type IdentityError = {
  code: IdentityErrorCode;
  message: string;
};

export type IdentityResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: IdentityError };

export function identitySuccess<T>(data: T): IdentityResult<T> {
  return { success: true, data };
}

export function identityFailure<T = void>(
  code: IdentityErrorCode,
  message: string
): IdentityResult<T> {
  return { success: false, error: { code, message } };
}
