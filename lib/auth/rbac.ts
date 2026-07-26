import type { UserRole } from "@/types/auth";
import type { AuthorizationResult, PermissionSlug } from "@/types/auth";

export function hasRole(userRoles: UserRole[], required: UserRole): boolean {
  return userRoles.includes(required);
}

export function hasAnyRole(
  userRoles: UserRole[],
  required: UserRole[]
): boolean {
  return required.some((role) => userRoles.includes(role));
}

export function hasAllRoles(
  userRoles: UserRole[],
  required: UserRole[]
): boolean {
  return required.every((role) => userRoles.includes(role));
}

export function hasPermission(
  userPermissions: string[],
  required: PermissionSlug
): boolean {
  return userPermissions.includes(required);
}

export function hasAnyPermission(
  userPermissions: string[],
  required: PermissionSlug[]
): boolean {
  return required.some((perm) => userPermissions.includes(perm));
}

export function hasAllPermissions(
  userPermissions: string[],
  required: PermissionSlug[]
): boolean {
  return required.every((perm) => userPermissions.includes(perm));
}

export function authorize(options: {
  userRoles: UserRole[];
  userPermissions: string[];
  requiredRoles?: UserRole[];
  requiredPermissions?: PermissionSlug[];
  requireAll?: boolean;
}): AuthorizationResult {
  const {
    userRoles,
    userPermissions,
    requiredRoles = [],
    requiredPermissions = [],
    requireAll = false,
  } = options;

  if (requiredRoles.length > 0) {
    const roleCheck = requireAll
      ? hasAllRoles(userRoles, requiredRoles)
      : hasAnyRole(userRoles, requiredRoles);

    if (!roleCheck) {
      return { allowed: false, reason: "Insufficient role." };
    }
  }

  if (requiredPermissions.length > 0) {
    const permCheck = requireAll
      ? hasAllPermissions(userPermissions, requiredPermissions)
      : hasAnyPermission(userPermissions, requiredPermissions);

    if (!permCheck) {
      return { allowed: false, reason: "Insufficient permissions." };
    }
  }

  return { allowed: true };
}

export function isPremiumPlan(plan: string): boolean {
  return plan === "PREMIUM" || plan === "ENTERPRISE";
}

export function isAdminRole(roles: UserRole[]): boolean {
  return hasAnyRole(roles, ["ADMIN" as UserRole, "SUPER_ADMIN" as UserRole]);
}
