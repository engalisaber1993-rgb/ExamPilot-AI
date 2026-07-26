import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { AuthCard, RegisterForm, SessionProvider } from "@/features/auth";
import { buildLocalizedMetadata } from "@/lib/i18n/metadata";
import { getServerLocale } from "@/lib/i18n/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const t = await getTranslations({ locale, namespace: "metadata" });

  return buildLocalizedMetadata({
    locale,
    path: "/register",
    title: t("registerTitle"),
    description: t("registerDescription"),
  });
}

export default async function RegisterPage() {
  const locale = await getServerLocale();
  const t = await getTranslations({ locale, namespace: "auth" });

  return (
    <SessionProvider>
      <AuthCard
        title={t("registerTitle")}
        description={t("registerDescription")}
      >
        <RegisterForm />
      </AuthCard>
    </SessionProvider>
  );
}
