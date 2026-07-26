import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";

import { siteConfig } from "@/config/site";
import { ThemeProvider } from "@/features/shell";
import { createThemeScriptContent } from "@/features/shell/lib/theme-script";
import { LocaleHtmlAttributes } from "@/features/i18n";
import { isRtlLocale } from "@/lib/i18n/config";
import { buildHreflangAlternates } from "@/lib/i18n/metadata";
import { getServerLocale } from "@/lib/i18n/server-locale";
import { hydrateCfmDashboard } from "@/services/certifications/cfm/cfm-hydrate.server";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const t = await getTranslations({ locale, namespace: "metadata" });

  return {
    title: {
      default: t("homeTitle"),
      template: `%s | ${siteConfig.name}`,
    },
    description: t("homeDescription"),
    metadataBase: new URL(siteConfig.url),
    alternates: buildHreflangAlternates("/"),
    openGraph: {
      title: t("homeTitle"),
      description: t("homeDescription"),
      url: siteConfig.url,
      siteName: siteConfig.name,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: siteConfig.name,
      description: t("homeDescription"),
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await hydrateCfmDashboard();

  const locale = await getServerLocale();
  const messages = await getMessages();
  const dir = isRtlLocale(locale) ? "rtl" : "ltr";

  return (
    <html
      lang={locale}
      dir={dir}
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: createThemeScriptContent(),
          }}
        />
      </head>
      <body className="min-h-full">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <LocaleHtmlAttributes locale={locale} />
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem
            disableTransitionOnChange
          >
            {children}
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
