import type { MetadataRoute } from "next";

import { siteConfig } from "@/config/site";
import { ROUTES } from "@/constants/routes";
import { SUPPORTED_LOCALES } from "@/lib/i18n/config";
import { LOCALE_DEFINITIONS } from "@/lib/i18n/locale-config";

/** Localized sitemap with hreflang-friendly URLs for all supported locales. */
export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = siteConfig.url;
  const routes = [
    ROUTES.landing,
    ROUTES.dashboard,
    ROUTES.study,
    ROUTES.practice,
    ROUTES.mockExams,
    ROUTES.aiTutor,
    ROUTES.aiMentor,
    ROUTES.flashcards,
    ROUTES.analytics,
    ROUTES.achievements,
    ROUTES.studyPlanner,
    ROUTES.settings,
    ROUTES.login,
    ROUTES.register,
  ];

  const entries: MetadataRoute.Sitemap = [];

  for (const route of routes) {
    for (const locale of SUPPORTED_LOCALES) {
      const path = route === ROUTES.landing && locale === "en"
        ? ""
        : locale === "en"
          ? route
          : `/${locale}${route}`;

      entries.push({
        url: `${baseUrl}${path}`,
        lastModified: new Date(),
        changeFrequency: route === ROUTES.landing ? "daily" : "weekly",
        priority: route === ROUTES.landing ? 1 : route === ROUTES.dashboard ? 0.9 : 0.7,
        alternates: {
          languages: Object.fromEntries(
            SUPPORTED_LOCALES.map((loc) => [
              LOCALE_DEFINITIONS[loc].bcp47,
              `${baseUrl}${
                route === ROUTES.landing && loc === "en"
                  ? ""
                  : loc === "en"
                    ? route
                    : `/${loc}${route}`
              }`,
            ])
          ),
        },
      });
    }
  }

  return entries;
}
