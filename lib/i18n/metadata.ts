import type { Metadata } from "next";

import { siteConfig } from "@/config/site";
import { SUPPORTED_LOCALES, type AppLocale } from "./config";
import { LOCALE_DEFINITIONS } from "./locale-config";

type LocalizedMetadataInput = {
  title: string;
  description: string;
  path?: string;
  locale: AppLocale;
};

/** Build hreflang alternates for a given path across all supported locales. */
export function buildHreflangAlternates(path = ""): Metadata["alternates"] {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const languages: Record<string, string> = {};

  for (const locale of SUPPORTED_LOCALES) {
    const bcp47 = LOCALE_DEFINITIONS[locale].bcp47;
    const url =
      locale === "en"
        ? `${siteConfig.url}${normalizedPath === "/" ? "" : normalizedPath}`
        : `${siteConfig.url}/${locale}${normalizedPath === "/" ? "" : normalizedPath}`;
    languages[bcp47] = url;
    languages[locale] = url;
  }

  languages["x-default"] = `${siteConfig.url}${normalizedPath === "/" ? "" : normalizedPath}`;

  return { languages };
}

export function buildLocalizedMetadata({
  title,
  description,
  path = "",
  locale,
}: LocalizedMetadataInput): Metadata {
  const definition = LOCALE_DEFINITIONS[locale];

  return {
    title,
    description,
    alternates: buildHreflangAlternates(path),
    openGraph: {
      title,
      description,
      url: `${siteConfig.url}${path}`,
      siteName: siteConfig.name,
      locale: definition.bcp47.replace("-", "_"),
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}
