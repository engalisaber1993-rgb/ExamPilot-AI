/**
 * Auth domain enums — re-exported from Prisma schema where applicable
 * so application types stay aligned with the database layer.
 */

export {
  UserRoleType as UserRole,
  SubscriptionPlan,
  SubscriptionStatus,
  Language,
  Theme,
} from "@/lib/generated/prisma";

/** OAuth / credentials provider identifiers (application layer). */
export enum AccountProvider {
  CREDENTIALS = "CREDENTIALS",
  GOOGLE = "GOOGLE",
  APPLE = "APPLE",
  MICROSOFT = "MICROSOFT",
  GITHUB = "GITHUB",
  EMAIL = "EMAIL",
}
