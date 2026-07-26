import type { UserRole } from "./enums";

/** Canonical permission slugs — extend as features are added. */
export const PERMISSIONS = {
  // Content
  CONTENT_READ: "content:read",
  CONTENT_WRITE: "content:write",

  // Study
  STUDY_ACCESS: "study:access",
  PRACTICE_ACCESS: "practice:access",
  MOCK_EXAM_ACCESS: "mock_exam:access",

  // AI features
  AI_TUTOR_ACCESS: "ai_tutor:access",
  AI_MENTOR_ACCESS: "ai_mentor:access",

  // Premium
  PREMIUM_FEATURES: "premium:access",

  // Instructor
  INSTRUCTOR_MANAGE_STUDENTS: "instructor:manage_students",
  INSTRUCTOR_CREATE_CONTENT: "instructor:create_content",

  // Admin
  ADMIN_ACCESS: "admin:access",
  ADMIN_MANAGE_USERS: "admin:manage_users",
  ADMIN_MANAGE_ROLES: "admin:manage_roles",
  ADMIN_MANAGE_ORGS: "admin:manage_orgs",

  // Organization
  ORG_MANAGE: "org:manage",
  ORG_VIEW: "org:view",
  TEAM_MANAGE: "team:manage",

  // Reviewer
  CONTENT_REVIEW: "content:review",

  // Support
  SUPPORT_ACCESS: "support:access",
  SUPPORT_MANAGE_TICKETS: "support:manage_tickets",
} as const;

export type PermissionSlug = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export type RoleDefinition = {
  slug: string;
  type: UserRole;
  displayName: string;
  description: string;
  permissions: PermissionSlug[];
};

export type RouteAccessRule = {
  path: string;
  permissions?: PermissionSlug[];
  roles?: UserRole[];
  requireAll?: boolean;
};

export type AuthorizationResult =
  | { allowed: true }
  | { allowed: false; reason: string };
