"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Check, ChevronDown, Globe } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import {
  LOCALE_STORAGE_KEY,
  isRtlLocale,
  type AppLocale,
} from "@/lib/i18n/config";
import { LOCALE_LIST, getLocaleDefinition } from "@/lib/i18n/locale-config";
import { detectBrowserLocale } from "@/lib/i18n/detection";
import { updateLocaleAction } from "@/features/i18n/actions/locale.actions";

type LanguageSelectorProps = {
  variant?: "default" | "compact" | "auth";
  className?: string;
};

function applyDocumentLocale(locale: AppLocale) {
  document.documentElement.lang = locale;
  document.documentElement.dir = isRtlLocale(locale) ? "rtl" : "ltr";
}

export function LanguageSelector({ variant = "default", className }: LanguageSelectorProps) {
  const currentLocale = useLocale() as AppLocale;
  const t = useTranslations("common");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const current = getLocaleDefinition(currentLocale);

  useEffect(() => {
    applyDocumentLocale(currentLocale);
  }, [currentLocale]);

  useEffect(() => {
    const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (!stored) {
      const detected = detectBrowserLocale();
      if (detected !== currentLocale) {
        startTransition(async () => {
          await updateLocaleAction(detected);
          localStorage.setItem(LOCALE_STORAGE_KEY, detected);
          router.refresh();
        });
      }
    }
  }, [currentLocale, router]);

  const handleSelect = useCallback(
    (locale: AppLocale) => {
      if (locale === currentLocale) {
        setOpen(false);
        return;
      }

      startTransition(async () => {
        localStorage.setItem(LOCALE_STORAGE_KEY, locale);
        applyDocumentLocale(locale);
        await updateLocaleAction(locale);
        setOpen(false);
        router.refresh();
      });
    },
    [currentLocale, router]
  );

  const triggerLabel =
    variant === "compact" ? (
      <span className="text-base leading-none">{current.flag}</span>
    ) : (
      <>
        <span className="text-base leading-none">{current.flag}</span>
        <span className="hidden sm:inline">{current.nativeName}</span>
        <ChevronDown className="h-3.5 w-3.5 opacity-60" />
      </>
    );

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant={variant === "auth" ? "outline" : "ghost"}
          size="sm"
          className={cn(
            "gap-2",
            variant === "auth" && "border-white/10 bg-white/5",
            className
          )}
          disabled={isPending}
          aria-label={current.nativeName}
        >
          {variant === "default" && <Globe className="h-4 w-4 opacity-70" />}
          {triggerLabel}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="max-h-[min(24rem,70vh)] w-56 overflow-y-auto"
      >
        <p className="px-2 py-1.5 text-xs text-muted-foreground">
          {t("selectLanguage")}
        </p>
        <DropdownMenuSeparator />
        {LOCALE_LIST.map((locale) => (
          <DropdownMenuItem
            key={locale.code}
            onClick={() => handleSelect(locale.code)}
            className="flex cursor-pointer items-center justify-between gap-2"
          >
            <span className="flex items-center gap-2.5">
              <span className="text-base">{locale.flag}</span>
              <span className="flex flex-col">
                <span className="text-sm font-medium leading-tight">{locale.nativeName}</span>
                <span className="text-xs text-muted-foreground">{locale.englishName}</span>
              </span>
            </span>
            {locale.code === currentLocale && (
              <Check className="h-4 w-4 shrink-0 text-primary" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
