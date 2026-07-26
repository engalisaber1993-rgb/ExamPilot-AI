/**
 * Enterprise Identity Platform — email delivery adapter.
 */

import { env } from "@/config/env";
import type { EmailMessage } from "@/types/identity-platform";

type SmtpTransport = {
  sendMail(options: {
    from: string;
    to: string;
    subject: string;
    html: string;
    text?: string;
  }): Promise<unknown>;
};

async function createSmtpTransport(): Promise<SmtpTransport | null> {
  if (!env.email.host) {
    return null;
  }

  try {
    const nodemailer = await import("nodemailer");
    return nodemailer.createTransport({
      host: env.email.host,
      port: env.email.port,
      secure: env.email.secure,
      auth:
        env.email.user && env.email.password
          ? { user: env.email.user, pass: env.email.password }
          : undefined,
    });
  } catch {
    return null;
  }
}

export const emailDeliveryService = {
  async send(message: EmailMessage): Promise<void> {
    const transport = await createSmtpTransport();

    if (!transport) {
      if (env.isDev) {
        console.info("[identity-email:dev]", {
          to: message.to,
          subject: message.subject,
          preview: message.text ?? message.html.slice(0, 200),
        });
        return;
      }
      throw new Error("Email transport is not configured.");
    }

    await transport.sendMail({
      from: env.email.from,
      to: message.to,
      subject: message.subject,
      html: message.html,
      text: message.text,
    });
  },

  buildMagicLinkUrl(token: string, email: string): string {
    const params = new URLSearchParams({ token, email });
    return `${env.appUrl}/api/auth/callback/email?${params.toString()}`;
  },

  buildPasswordResetUrl(token: string): string {
    return `${env.appUrl}/reset-password?token=${encodeURIComponent(token)}`;
  },

  buildEmailVerificationUrl(token: string): string {
    return `${env.appUrl}/verify-email?token=${encodeURIComponent(token)}`;
  },
} as const;
