import { prismaIdentityStore } from "@/lib/repositories/identity-platform/prisma-identity.repository";
import { hashPassword, validatePasswordStrength } from "@/lib/auth/password";
import type { AuthResult, RegisterInput } from "@/types/auth";
import { UserRole } from "@/types/auth";
import { identityPlatform } from "@/services/identity-platform";

export const authService = {
  async register(input: RegisterInput): Promise<AuthResult<{ userId: string }>> {
    const email = input.email.toLowerCase().trim();
    const name = input.name.trim();

    const passwordError = validatePasswordStrength(input.password);
    if (passwordError) {
      return {
        success: false,
        error: { code: "WEAK_PASSWORD", message: passwordError },
      };
    }

    const existing = await prismaIdentityStore.users.findByEmail(email);
    if (existing) {
      return {
        success: false,
        error: { code: "EMAIL_EXISTS", message: "An account with this email already exists." },
      };
    }

    const passwordHash = await hashPassword(input.password);
    const initials = name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    const user = await prismaIdentityStore.users.create({
      email,
      name,
      passwordHash,
    });

    const { prisma } = await import("@/lib/db/prisma");
    await prisma.$transaction(async (tx) => {
      await tx.profile.create({
        data: {
          userId: user.id,
          avatarInitials: initials,
        },
      });

      await tx.subscription.create({
        data: { userId: user.id },
      });

      const studentRole = await tx.role.findFirst({
        where: { slug: "student", organizationId: null },
      });

      if (studentRole) {
        await tx.userRole.create({
          data: {
            userId: user.id,
            roleId: studentRole.id,
          },
        });
      }
    });

    return { success: true, data: { userId: user.id } };
  },

  async getUserByEmail(email: string) {
    const { prisma } = await import("@/lib/db/prisma");
    return prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      include: {
        profile: true,
        subscription: true,
        userRoles: { include: { role: true } },
      },
    });
  },

  async getUserById(userId: string) {
    const { prisma } = await import("@/lib/db/prisma");
    return prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        subscription: true,
        userRoles: { include: { role: true } },
      },
    });
  },

  async deactivateUser(userId: string) {
    await prismaIdentityStore.users.deactivate(userId);
    await identityPlatform.sessions.revokeAllSessions(userId);
    await identityPlatform.refreshTokens.revokeAllForUser(userId);
    return prismaIdentityStore.users.findById(userId);
  },

  async assignDefaultRole(userId: string, roleType: UserRole = UserRole.STUDENT) {
    const { prisma } = await import("@/lib/db/prisma");
    const role = await prisma.role.findFirst({
      where: { type: roleType },
    });

    if (!role) {
      return null;
    }

    return prisma.userRole.upsert({
      where: {
        userId_roleId: { userId, roleId: role.id },
      },
      create: { userId, roleId: role.id },
      update: {},
    });
  },
} as const;
