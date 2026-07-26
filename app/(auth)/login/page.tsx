import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";

import { AuthCard, LoginForm, SessionProvider } from "@/features/auth";
import { buildLocalizedMetadata } from "@/lib/i18n/metadata";
import { getServerLocale } from "@/lib/i18n/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const t = await getTranslations({ locale, namespace: "metadata" });

  return buildLocalizedMetadata({
    locale,
    path: "/login",
    title: t("loginTitle"),
    description: t("loginDescription"),
  });
}

export default async function LoginPage() {
  const locale = await getServerLocale();
  const t = await getTranslations({ locale, namespace: "auth" });
  const tc = await getTranslations({ locale, namespace: "common" });

  return (
    <SessionProvider>
      <AuthCard
        title={t("loginTitle")}
        description={t("loginDescription")}
      >
        <Suspense fallback={<p className="text-sm text-muted-foreground">{tc("loading")}</p>}>
          <LoginForm />
        </Suspense>
      </AuthCard>
    </SessionProvider>
  );
}
