"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { siteConfig } from "@/config/site";
import { ROUTES } from "@/constants/routes";
import { Logo } from "./logo";

const FOOTER_SECTIONS = [
  {
    titleKey: "company",
    links: [
      { labelKey: "about", href: "#about" },
      { labelKey: "careers", href: "#contact" },
      { labelKey: "blog", href: "#blog" },
      { labelKey: "contact", href: "#contact" },
    ],
  },
  {
    titleKey: "resources",
    links: [
      { labelKey: "features", href: "#features" },
      { labelKey: "certifications", href: "#certifications" },
      { labelKey: "marketplace", href: "#marketplace" },
      { labelKey: "pricing", href: "#pricing" },
    ],
  },
  {
    titleKey: "developers",
    links: [
      { labelKey: "api", href: "#contact" },
      { labelKey: "documentation", href: "#contact" },
      { labelKey: "changelog", href: "#blog" },
      { labelKey: "status", href: "#contact" },
    ],
  },
  {
    titleKey: "legal",
    links: [
      { labelKey: "privacy", href: "#contact" },
      { labelKey: "terms", href: "#contact" },
      { labelKey: "security", href: "#contact" },
      { labelKey: "cookies", href: "#contact" },
    ],
  },
] as const;

export function LandingFooter() {
  const t = useTranslations("landing.footer");
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border/60 bg-background/50">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <Logo />
            <p className="mt-4 max-w-xs text-sm text-muted-foreground">
              {t("tagline")}
            </p>
            <div className="mt-6 flex gap-4">
              <Link
                href="https://twitter.com/exampilotai"
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                target="_blank"
                rel="noopener noreferrer"
              >
                Twitter
              </Link>
              <Link
                href="https://linkedin.com/company/exampilotai"
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn
              </Link>
              <Link
                href="https://github.com/exampilotai"
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub
              </Link>
            </div>
          </div>

          {FOOTER_SECTIONS.map(({ titleKey, links }) => (
            <div key={titleKey}>
              <h3 className="text-sm font-semibold">{t(titleKey)}</h3>
              <ul className="mt-4 space-y-3">
                {links.map(({ labelKey, href }) => (
                  <li key={labelKey}>
                    <Link
                      href={href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {t(labelKey)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border/60 pt-8 sm:flex-row">
          <p className="text-xs text-muted-foreground">
            &copy; {year} {siteConfig.name}. {t("rights")}
          </p>
          <div className="flex gap-4 text-xs text-muted-foreground">
            <Link href={ROUTES.login} className="hover:text-foreground">
              {t("login")}
            </Link>
            <Link href={ROUTES.register} className="hover:text-foreground">
              {t("getStarted")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
