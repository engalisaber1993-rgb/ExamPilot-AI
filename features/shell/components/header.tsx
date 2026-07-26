"use client";

import { Menu, Bell, Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { userService } from "@/services/user/user.service";
import { UserMenu } from "@/features/auth";
import { LanguageSelector } from "@/features/i18n";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "./theme-toggle";

type HeaderProps = {
  onMenuClick: () => void;
};

export function Header({ onMenuClick }: HeaderProps) {
  const t = useTranslations("common");
  const userProfile = userService.getCurrentUser();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/10 bg-background/60 px-4 backdrop-blur-xl sm:px-6">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={onMenuClick}
          aria-label={t("openMenu")}
        >
          <Menu className="h-5 w-5" />
        </Button>
        <div className="relative hidden sm:block">
          <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            placeholder={t("searchPlaceholder")}
            className="h-9 w-64 rounded-lg border border-white/10 bg-white/5 ps-9 pe-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 lg:w-80"
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" className="relative h-9 w-9" aria-label={t("notifications")}>
          <Bell className="h-4 w-4" />
          <span className="absolute end-2 top-2 h-2 w-2 rounded-full bg-primary" />
        </Button>
        <LanguageSelector variant="compact" />
        <ThemeToggle />
        <UserMenu
          name={userProfile.name}
          initials={userProfile.avatarInitials}
        />
      </div>
    </header>
  );
}
