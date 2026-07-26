import { PREMIUM_PERMISSIONS } from "@/lib/auth/permissions";
import { isPremiumPlan } from "@/lib/auth/rbac";
import { prisma } from "@/lib/db/prisma";
import type { UserRole } from "@/types/auth";
import { PERMISSIONS, type PermissionSlug } from "@/types/auth";

export type UserAuthContext = {
  roles: UserRole[];
  permissions: string[];
  subscriptionPlan: string;
  language: string;
  locale: string;
  theme: string;
};

export const rbacService = {
  async getUserAuthContext(userId: string): Promise<UserAuthContext> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        subscription: true,
        userRoles: {
          include: {
            role: {
              include: {
                rolePermissions: {
                  include: { permission: true },
                },
              },
            },
          },
        },
      },
    });

    if (!user) {
      return {
        roles: [],
        permissions: [],
        subscriptionPlan: "FREE",
        language: "EN",
        locale: "en-US",
        theme: "SYSTEM",
      };
    }

    const roles = user.userRoles.map((ur) => ur.role.type as UserRole);
    const permissionSet = new Set<string>();

    for (const userRole of user.userRoles) {
      for (const rp of userRole.role.rolePermissions) {
        permissionSet.add(rp.permission.slug);
      }
    }

    const subscriptionPlan = user.subscription?.plan ?? "FREE";

    if (isPremiumPlan(subscriptionPlan)) {
      for (const perm of PREMIUM_PERMISSIONS) {
        permissionSet.add(perm);
      }
    }

    return {
      roles,
      permissions: Array.from(permissionSet),
      subscriptionPlan,
      language: user.profile?.language ?? "EN",
      locale: user.profile?.locale ?? "en-US",
      theme: user.profile?.theme ?? "SYSTEM",
    };
  },

  async getUserPermissions(userId: string): Promise<string[]> {
    const context = await this.getUserAuthContext(userId);
    return context.permissions;
  },

  async getUserRoles(userId: string): Promise<UserRole[]> {
    const context = await this.getUserAuthContext(userId);
    return context.roles;
  },

  async assignRole(userId: string, roleSlug: string, assignedBy?: string) {
    const role = await prisma.role.findFirst({ where: { slug: roleSlug, organizationId: null } });
    if (!role) {
      throw new Error(`Role not found: ${roleSlug}`);
    }

    return prisma.userRole.upsert({
      where: {
        userId_roleId: { userId, roleId: role.id },
      },
      create: { userId, roleId: role.id, assignedBy },
      update: { assignedBy },
    });
  },

  async revokeRole(userId: string, roleSlug: string) {
    const role = await prisma.role.findFirst({ where: { slug: roleSlug, organizationId: null } });
    if (!role) {
      return null;
    }

    return prisma.userRole.delete({
      where: {
        userId_roleId: { userId, roleId: role.id },
      },
    });
  },

  async userHasPermission(userId: string, permission: PermissionSlug): Promise<boolean> {
    const permissions = await this.getUserPermissions(userId);
    return permissions.includes(permission);
  },

  async userHasRole(userId: string, role: UserRole): Promise<boolean> {
    const roles = await this.getUserRoles(userId);
    return roles.includes(role);
  },

  async seedSystemRolesAndPermissions() {
    for (const perm of Object.values(PERMISSIONS)) {
      const [resource, action] = perm.split(":");
      await prisma.permission.upsert({
        where: { slug: perm },
        create: {
          slug: perm,
          name: perm.replace(":", " "),
          resource: resource ?? perm,
          action: action ?? "access",
        },
        update: {},
      });
    }

    const { SYSTEM_ROLES, PERMISSION_DEFINITIONS } = await import(
      "@/lib/auth/permissions"
    );

    for (const def of PERMISSION_DEFINITIONS) {
      await prisma.permission.upsert({
        where: { slug: def.slug },
        create: def,
        update: {
          name: def.name,
          description: def.description,
          resource: def.resource,
          action: def.action,
        },
      });
    }

    for (const roleDef of SYSTEM_ROLES) {
      const existing = await prisma.role.findFirst({
        where: { slug: roleDef.slug, organizationId: null, isSystem: true },
      });

      const role = existing
        ? await prisma.role.update({
            where: { id: existing.id },
            data: {
              displayName: roleDef.displayName,
              description: roleDef.description,
            },
          })
        : await prisma.role.create({
            data: {
              slug: roleDef.slug,
              type: roleDef.type,
              displayName: roleDef.displayName,
              description: roleDef.description,
              isSystem: true,
              organizationId: null,
            },
          });

      for (const permSlug of roleDef.permissions) {
        const permission = await prisma.permission.findUnique({
          where: { slug: permSlug },
        });
        if (permission) {
          await prisma.rolePermission.upsert({
            where: {
              roleId_permissionId: {
                roleId: role.id,
                permissionId: permission.id,
              },
            },
            create: {
              roleId: role.id,
              permissionId: permission.id,
            },
            update: {},
          });
        }
      }
    }
  },
} as const;
