import type { UserRole } from "@/types/auth";
import { PERMISSIONS, UserRole as UserRoleEnum, type PermissionSlug, type RoleDefinition } from "@/types/auth";

/** System role definitions with default permission sets. */
export const SYSTEM_ROLES: RoleDefinition[] = [
  {
    slug: "student",
    type: UserRoleEnum.STUDENT,
    displayName: "Student",
    description: "Default learner role with access to study features.",
    permissions: [
      PERMISSIONS.CONTENT_READ,
      PERMISSIONS.STUDY_ACCESS,
      PERMISSIONS.PRACTICE_ACCESS,
      PERMISSIONS.MOCK_EXAM_ACCESS,
      PERMISSIONS.AI_TUTOR_ACCESS,
      PERMISSIONS.AI_MENTOR_ACCESS,
    ],
  },
  {
    slug: "instructor",
    type: UserRoleEnum.INSTRUCTOR,
    displayName: "Instructor",
    description: "Can manage students and create content.",
    permissions: [
      PERMISSIONS.CONTENT_READ,
      PERMISSIONS.CONTENT_WRITE,
      PERMISSIONS.STUDY_ACCESS,
      PERMISSIONS.PRACTICE_ACCESS,
      PERMISSIONS.MOCK_EXAM_ACCESS,
      PERMISSIONS.AI_TUTOR_ACCESS,
      PERMISSIONS.AI_MENTOR_ACCESS,
      PERMISSIONS.INSTRUCTOR_MANAGE_STUDENTS,
      PERMISSIONS.INSTRUCTOR_CREATE_CONTENT,
      PERMISSIONS.ORG_VIEW,
      PERMISSIONS.TEAM_MANAGE,
    ],
  },
  {
    slug: "admin",
    type: UserRoleEnum.ADMIN,
    displayName: "Administrator",
    description: "Platform administrator with management access.",
    permissions: [
      PERMISSIONS.CONTENT_READ,
      PERMISSIONS.CONTENT_WRITE,
      PERMISSIONS.STUDY_ACCESS,
      PERMISSIONS.PRACTICE_ACCESS,
      PERMISSIONS.MOCK_EXAM_ACCESS,
      PERMISSIONS.AI_TUTOR_ACCESS,
      PERMISSIONS.AI_MENTOR_ACCESS,
      PERMISSIONS.PREMIUM_FEATURES,
      PERMISSIONS.ADMIN_ACCESS,
      PERMISSIONS.ADMIN_MANAGE_USERS,
      PERMISSIONS.ADMIN_MANAGE_ROLES,
      PERMISSIONS.ADMIN_MANAGE_ORGS,
      PERMISSIONS.ORG_MANAGE,
      PERMISSIONS.ORG_VIEW,
      PERMISSIONS.TEAM_MANAGE,
    ],
  },
  {
    slug: "super_admin",
    type: UserRoleEnum.SUPER_ADMIN,
    displayName: "Super Administrator",
    description: "Full platform access.",
    permissions: Object.values(PERMISSIONS),
  },
  {
    slug: "org_admin",
    type: UserRoleEnum.ORG_ADMIN,
    displayName: "Organization Admin",
    description: "Manages organization settings, members, and teams.",
    permissions: [
      PERMISSIONS.CONTENT_READ,
      PERMISSIONS.CONTENT_WRITE,
      PERMISSIONS.STUDY_ACCESS,
      PERMISSIONS.PRACTICE_ACCESS,
      PERMISSIONS.MOCK_EXAM_ACCESS,
      PERMISSIONS.AI_TUTOR_ACCESS,
      PERMISSIONS.AI_MENTOR_ACCESS,
      PERMISSIONS.INSTRUCTOR_MANAGE_STUDENTS,
      PERMISSIONS.INSTRUCTOR_CREATE_CONTENT,
      PERMISSIONS.ORG_MANAGE,
      PERMISSIONS.ORG_VIEW,
      PERMISSIONS.TEAM_MANAGE,
    ],
  },
  {
    slug: "reviewer",
    type: UserRoleEnum.REVIEWER,
    displayName: "Reviewer",
    description: "Reviews and approves content submissions.",
    permissions: [
      PERMISSIONS.CONTENT_READ,
      PERMISSIONS.CONTENT_WRITE,
      PERMISSIONS.CONTENT_REVIEW,
      PERMISSIONS.ORG_VIEW,
    ],
  },
  {
    slug: "support",
    type: UserRoleEnum.SUPPORT,
    displayName: "Support",
    description: "Handles user support tickets and account assistance.",
    permissions: [
      PERMISSIONS.CONTENT_READ,
      PERMISSIONS.SUPPORT_ACCESS,
      PERMISSIONS.SUPPORT_MANAGE_TICKETS,
      PERMISSIONS.ADMIN_MANAGE_USERS,
      PERMISSIONS.ORG_VIEW,
    ],
  },
];

/** All permission definitions for seeding. */
export const PERMISSION_DEFINITIONS: Array<{
  slug: PermissionSlug;
  name: string;
  description: string;
  resource: string;
  action: string;
}> = [
  {
    slug: PERMISSIONS.CONTENT_READ,
    name: "Read Content",
    description: "View study modules and learning resources.",
    resource: "content",
    action: "read",
  },
  {
    slug: PERMISSIONS.CONTENT_WRITE,
    name: "Write Content",
    description: "Create and edit learning content.",
    resource: "content",
    action: "write",
  },
  {
    slug: PERMISSIONS.STUDY_ACCESS,
    name: "Study Access",
    description: "Access study modules.",
    resource: "study",
    action: "access",
  },
  {
    slug: PERMISSIONS.PRACTICE_ACCESS,
    name: "Practice Access",
    description: "Access practice questions.",
    resource: "practice",
    action: "access",
  },
  {
    slug: PERMISSIONS.MOCK_EXAM_ACCESS,
    name: "Mock Exam Access",
    description: "Take mock exams.",
    resource: "mock_exam",
    action: "access",
  },
  {
    slug: PERMISSIONS.AI_TUTOR_ACCESS,
    name: "AI Tutor Access",
    description: "Use the AI tutor feature.",
    resource: "ai_tutor",
    action: "access",
  },
  {
    slug: PERMISSIONS.AI_MENTOR_ACCESS,
    name: "AI Mentor Access",
    description: "Use the AI mentor feature.",
    resource: "ai_mentor",
    action: "access",
  },
  {
    slug: PERMISSIONS.PREMIUM_FEATURES,
    name: "Premium Features",
    description: "Access premium subscription features.",
    resource: "premium",
    action: "access",
  },
  {
    slug: PERMISSIONS.INSTRUCTOR_MANAGE_STUDENTS,
    name: "Manage Students",
    description: "Manage assigned students.",
    resource: "instructor",
    action: "manage_students",
  },
  {
    slug: PERMISSIONS.INSTRUCTOR_CREATE_CONTENT,
    name: "Create Content",
    description: "Create instructor content.",
    resource: "instructor",
    action: "create_content",
  },
  {
    slug: PERMISSIONS.ADMIN_ACCESS,
    name: "Admin Access",
    description: "Access the admin panel.",
    resource: "admin",
    action: "access",
  },
  {
    slug: PERMISSIONS.ADMIN_MANAGE_USERS,
    name: "Manage Users",
    description: "Manage platform users.",
    resource: "admin",
    action: "manage_users",
  },
  {
    slug: PERMISSIONS.ADMIN_MANAGE_ROLES,
    name: "Manage Roles",
    description: "Manage roles and permissions.",
    resource: "admin",
    action: "manage_roles",
  },
  {
    slug: PERMISSIONS.ADMIN_MANAGE_ORGS,
    name: "Manage Organizations",
    description: "Manage organizations.",
    resource: "admin",
    action: "manage_orgs",
  },
  {
    slug: PERMISSIONS.ORG_MANAGE,
    name: "Manage Organization",
    description: "Manage own organization settings.",
    resource: "org",
    action: "manage",
  },
  {
    slug: PERMISSIONS.ORG_VIEW,
    name: "View Organization",
    description: "View organization details.",
    resource: "org",
    action: "view",
  },
  {
    slug: PERMISSIONS.TEAM_MANAGE,
    name: "Manage Teams",
    description: "Manage teams within an organization.",
    resource: "team",
    action: "manage",
  },
  {
    slug: PERMISSIONS.CONTENT_REVIEW,
    name: "Review Content",
    description: "Review and approve submitted content.",
    resource: "content",
    action: "review",
  },
  {
    slug: PERMISSIONS.SUPPORT_ACCESS,
    name: "Support Access",
    description: "Access the support console.",
    resource: "support",
    action: "access",
  },
  {
    slug: PERMISSIONS.SUPPORT_MANAGE_TICKETS,
    name: "Manage Support Tickets",
    description: "Manage and resolve support tickets.",
    resource: "support",
    action: "manage_tickets",
  },
];

/** Premium plans receive this permission automatically. */
export const PREMIUM_PERMISSIONS: PermissionSlug[] = [PERMISSIONS.PREMIUM_FEATURES];

/** Route-to-permission mapping for middleware. */
export const ROUTE_PERMISSIONS: Record<string, PermissionSlug[]> = {
  "/admin": [PERMISSIONS.ADMIN_ACCESS],
  "/analytics": [PERMISSIONS.PREMIUM_FEATURES],
};

/** Route-to-role mapping for middleware. */
export const ROUTE_ROLES: Record<string, UserRole[]> = {
  "/admin": [UserRoleEnum.ADMIN, UserRoleEnum.SUPER_ADMIN, UserRoleEnum.SUPPORT],
};
