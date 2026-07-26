/**
 * Enterprise Identity Platform — domain enums.
 */

export {
  UserRoleType as UserRole,
  Platform,
  DeviceTrustLevel,
  AuditAction,
  SecurityEventType,
  SecurityEventSeverity,
  OrganizationType,
  OrganizationStatus,
  MfaType,
} from "@/lib/generated/prisma";

/** OAuth / credentials provider identifiers. */
export enum AuthProvider {
  CREDENTIALS = "credentials",
  GOOGLE = "google",
  APPLE = "apple",
  MICROSOFT_ENTRA_ID = "microsoft-entra-id",
  GITHUB = "github",
  EMAIL = "email",
}
