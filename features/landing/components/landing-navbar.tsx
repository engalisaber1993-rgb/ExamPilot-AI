"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { LanguageSelector } from "@/features/i18n";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { ThemeSelector } from "./theme-selector";

const NAV_LINKS = [
  { href: "#features", labelKey: "features" },
  { href: "#certifications", labelKey: "certifications" },
  { href: "#marketplace", labelKey: "marketplace" },
  { href: "#pricing", labelKey: "pricing" },
  { href: "#enterprise", labelKey: "enterprise" },
  { href: "#about", labelKey: "about" },
  { href: "#blog", labelKey: "blog" },
  { href: "#contact", labelKey: "contact" },
] as const;

export function LandingNavbar() {
  const t = useTranslations("landing.nav");
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled
          ? "border-b border-border/60 bg-background/80 shadow-sm backdrop-blur-xl"
          : "bg-transparent",
      )}
    >
      <nav
        className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
        aria-label="Main navigation"
      >
        <Logo />

        <div className="hidden items-center gap-1 xl:flex">
          {NAV_LINKS.map(({ href, labelKey }) => (
            <Link
              key={href}
              href={href}
              className="rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              {t(labelKey)}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-1 md:flex">
          <LanguageSelector variant="compact" />
          <ThemeSelector />
          <Button variant="ghost" size="sm" asChild>
            <Link href={ROUTES.login}>{t("login")}</Link>
          </Button>
          <Button size="sm" asChild className="shadow-md shadow-primary/20">
            <Link href={ROUTES.register}>{t("getStarted")}</Link>
          </Button>
        </div>

        <div className="flex items-center gap-1 md:hidden">
          <LanguageSelector variant="compact" />
          <ThemeSelector />
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9"
            onClick={() => setMobileOpen((open) => !open)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? t("closeMenu") : t("openMenu")}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </nav>

      {mobileOpen ? (
        <div className="border-t border-border/60 bg-background/95 backdrop-blur-xl md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4">
            {NAV_LINKS.map(({ href, labelKey }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-accent"
              >
                {t(labelKey)}
              </Link>
            ))}
            <div className="mt-3 flex flex-col gap-2 border-t border-border/60 pt-4">
              <Button variant="outline" asChild>
                <Link href={ROUTES.login} onClick={() => setMobileOpen(false)}>
                  {t("login")}
                </Link>
              </Button>
              <Button asChild>
                <Link href={ROUTES.register} onClick={() => setMobileOpen(false)}>
                  {t("getStarted")}
                </Link>
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
