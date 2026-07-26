/**
 * Auth.js sign-in lifecycle hooks — session, device, login history, audit.
 */

import { cookies } from "next/headers";

import type { Account, User } from "next-auth";

import { extractServerRequestContext } from "@/lib/auth/request-context";
import { LOCALE_COOKIE, resolveLocale } from "@/lib/i18n/config";
import { localeToPrismaLanguage } from "@/lib/i18n/detection";
import { getBcp47Locale } from "@/lib/i18n/locale-config";
import { AuditAction } from "@/lib/generated/prisma";
import { prisma } from "@/lib/db/prisma";
import { identityPlatform } from "@/services/identity-platform";

export async function handleSignInEvent(params: {
  user: User;
  account: Account | null;
  isNewUser?: boolean;
}): Promise<void> {
  const { user, account } = params;
  if (!user.id || !user.email) {
    return;
  }

  const context = await extractServerRequestContext();

  const deviceResult = await identityPlatform.devices.registerOrUpdate(user.id, context);
  const deviceId = deviceResult.success ? deviceResult.data.id : null;

  const sessionResult = await identityPlatform.sessions.createSession(user.id, context, {
    deviceId,
  });

  if (sessionResult.success) {
    await identityPlatform.refreshTokens.issueTokenPair(
      user.id,
      sessionResult.data.id,
      context
    );
  }

  await identityPlatform.loginHistory.recordSuccess(user.email, user.id, context);

  await identityPlatform.auditLogs.record({
    actorId: user.id,
    action: AuditAction.LOGIN,
    resourceType: "user",
    resourceId: user.id,
    metadata: {
      provider: account?.provider ?? "unknown",
      isNewUser: params.isNewUser ?? false,
    },
    context,
  });

  if (account?.provider && account.provider !== "credentials") {
    await prisma.user.update({
      where: { id: user.id },
      data: { emailVerified: new Date() },
    });
  }
}

export async function handleSignOutEvent(userId: string): Promise<void> {
  const context = await extractServerRequestContext();

  await identityPlatform.sessions.revokeAllSessions(userId);
  await identityPlatform.refreshTokens.revokeAllForUser(userId);

  await identityPlatform.auditLogs.record({
    actorId: userId,
    action: AuditAction.LOGOUT,
    resourceType: "user",
    resourceId: userId,
    context,
  });
}

export async function handleCreateUserEvent(user: User): Promise<void> {
  if (!user.id) {
    return;
  }

  await prisma.$transaction(async (tx) => {
    const initials = (user.name ?? user.email ?? "U")
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    const cookieStore = await cookies();
    const locale = resolveLocale(cookieStore.get(LOCALE_COOKIE)?.value);

    await tx.profile.create({
      data: {
        userId: user.id!,
        avatarInitials: initials,
        language: localeToPrismaLanguage(locale) as "EN",
        locale: getBcp47Locale(locale),
      },
    });

    await tx.subscription.create({
      data: {
        userId: user.id!,
      },
    });

    const studentRole = await tx.role.findFirst({
      where: { slug: "student", organizationId: null },
    });

    if (studentRole) {
      await tx.userRole.create({
        data: {
          userId: user.id!,
          roleId: studentRole.id,
        },
      });
    }
  });

  const context = await extractServerRequestContext();
  await identityPlatform.emailVerification.sendVerification(user.id, context);
}
