import { PrismaAdapter } from "@auth/prisma-adapter";
import NextAuth from "next-auth";

import { env } from "@/config/env";
import { authConfig } from "@/lib/auth/auth.config";
import { handleCreateUserEvent, handleSignInEvent, handleSignOutEvent } from "@/lib/auth/hooks";
import { buildAuthProviders } from "@/lib/auth/providers";
import { prisma } from "@/lib/db/prisma";
import { rbacService } from "@/services/auth/rbac.service";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  secret: env.authSecret,
  adapter: PrismaAdapter(prisma),
  providers: buildAuthProviders(),
  events: {
    async signIn({ user, account, isNewUser }) {
      await handleSignInEvent({ user, account: account ?? null, isNewUser });
    },
    async signOut(message) {
      if ("token" in message) {
        const userId = message.token?.sub;
        if (userId) {
          await handleSignOutEvent(userId);
        }
        return;
      }

      const userId = message.session?.userId;
      if (userId) {
        await handleSignOutEvent(userId);
      }
    },
    async createUser({ user }) {
      await handleCreateUserEvent(user);
    },
  },
  callbacks: {
    ...authConfig.callbacks,
    async jwt({ token, user, trigger }) {
      if (user) {
        token.id = user.id;
        token.roles = user.roles;
        token.permissions = user.permissions;
        token.subscriptionPlan = user.subscriptionPlan;
        token.language = user.language;
        token.locale = user.locale;
        token.theme = user.theme;
      }

      if (trigger === "update" && token.id) {
        const authContext = await rbacService.getUserAuthContext(token.id as string);
        token.roles = authContext.roles;
        token.permissions = authContext.permissions;
        token.subscriptionPlan = authContext.subscriptionPlan;
        token.language = authContext.language;
        token.locale = authContext.locale;
        token.theme = authContext.theme;
      }

      return token;
    },
  },
});
