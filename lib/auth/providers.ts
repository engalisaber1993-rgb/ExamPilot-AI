/**
 * Auth.js v5 provider configuration — production-ready OAuth + credentials + magic link.
 */

import Apple from "next-auth/providers/apple";
import Credentials from "next-auth/providers/credentials";
import Email from "next-auth/providers/email";
import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";
import MicrosoftEntraID from "next-auth/providers/microsoft-entra-id";
import type { Provider } from "next-auth/providers";
import { z } from "zod";

import { env } from "@/config/env";
import { verifyPassword } from "@/lib/auth/password";
import { prismaIdentityStore } from "@/lib/repositories/identity-platform/prisma-identity.repository";
import { rbacService } from "@/services/auth/rbac.service";

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  mfaCode: z.string().optional(),
});

function buildOAuthProviders(): Provider[] {
  const providers: Provider[] = [];

  if (env.oauth.google.clientId && env.oauth.google.clientSecret) {
    providers.push(
      Google({
        clientId: env.oauth.google.clientId,
        clientSecret: env.oauth.google.clientSecret,
        allowDangerousEmailAccountLinking: false,
      })
    );
  }

  if (env.oauth.apple.clientId && env.oauth.apple.clientSecret) {
    providers.push(
      Apple({
        clientId: env.oauth.apple.clientId,
        clientSecret: env.oauth.apple.clientSecret,
        allowDangerousEmailAccountLinking: false,
      })
    );
  }

  if (
    env.oauth.microsoft.clientId &&
    env.oauth.microsoft.clientSecret &&
    env.oauth.microsoft.issuer
  ) {
    providers.push(
      MicrosoftEntraID({
        clientId: env.oauth.microsoft.clientId,
        clientSecret: env.oauth.microsoft.clientSecret,
        issuer: env.oauth.microsoft.issuer,
        allowDangerousEmailAccountLinking: false,
      })
    );
  }

  if (env.oauth.github.clientId && env.oauth.github.clientSecret) {
    providers.push(
      GitHub({
        clientId: env.oauth.github.clientId,
        clientSecret: env.oauth.github.clientSecret,
        allowDangerousEmailAccountLinking: false,
      })
    );
  }

  return providers;
}

function buildEmailProvider(): Provider {
  return Email({
    server: {
      host: env.email.host ?? "localhost",
      port: env.email.port ?? 1025,
      auth: {
        user: env.email.user ?? "dev",
        pass: env.email.password ?? "dev",
      },
    },
    from: env.email.from,
    maxAge: 60 * 60,
    async sendVerificationRequest({ identifier: email, url }) {
      const { emailDeliveryService } = await import(
        "@/services/identity-platform/services/email-delivery.service"
      );
      await emailDeliveryService.send({
        to: email,
        subject: "Sign in to ExamPilot AI",
        html: `<p>Click the link below to sign in. This link expires in 1 hour.</p><p><a href="${url}">Sign in</a></p>`,
        text: `Sign in to ExamPilot AI: ${url}`,
      });
    },
  });
}

export function buildAuthProviders(): Provider[] {
  const providers: Provider[] = [
    Credentials({
      id: "credentials",
      name: "Email and Password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        mfaCode: { label: "Authentication code", type: "text" },
      },
      async authorize(credentials) {
        const parsed = credentialsSchema.safeParse(credentials);
        if (!parsed.success) {
          return null;
        }

        const { email, password, mfaCode } = parsed.data;
        const user = await prismaIdentityStore.users.findByEmailWithPassword(
          email.toLowerCase()
        );

        if (!user?.passwordHash || !user.isActive) {
          return null;
        }

        const valid = await verifyPassword(password, user.passwordHash);
        if (!valid) {
          return null;
        }

        const mfaEnabled = await prismaIdentityStore.mfa.isMfaEnabled(user.id);
        if (mfaEnabled) {
          if (!mfaCode) {
            return null;
          }

          const { identityPlatform } = await import("@/services/identity-platform");
          const mfaResult = await identityPlatform.mfa.verify(user.id, mfaCode);
          if (!mfaResult.success || !mfaResult.data) {
            return null;
          }
        }

        const authContext = await rbacService.getUserAuthContext(user.id);

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          roles: authContext.roles,
          permissions: authContext.permissions,
          subscriptionPlan: authContext.subscriptionPlan,
          language: authContext.language,
          locale: authContext.locale,
          theme: authContext.theme,
        };
      },
    }),
    ...buildOAuthProviders(),
  ];

  const emailProvider = buildEmailProvider();
  providers.push(emailProvider);

  return providers;
}
