"use client";

import * as React from "react";
import type { ThemeProviderProps, UseThemeProps } from "next-themes";
import { themeConfig } from "../lib/theme-config";

const colorSchemes = ["light", "dark"];
const MEDIA = "(prefers-color-scheme: dark)";
const isServer = typeof window === "undefined";

const ThemeContext = React.createContext<UseThemeProps | undefined>(undefined);
const defaultContext: UseThemeProps = { setTheme: () => {}, themes: [] };

export const useTheme = () => React.useContext(ThemeContext) ?? defaultContext;

const defaultThemes = ["light", "dark"];

function getTheme(storageKey: string, fallback: string) {
  if (isServer) return fallback;

  try {
    return localStorage.getItem(storageKey) || fallback;
  } catch {
    return fallback;
  }
}

function getSystemTheme(query?: MediaQueryList | MediaQueryListEvent) {
  const media = query ?? window.matchMedia(MEDIA);
  return media.matches ? "dark" : "light";
}

function disableTransitionOnChange(nonce?: string) {
  const css = document.createElement("style");
  if (nonce) css.setAttribute("nonce", nonce);

  css.appendChild(
    document.createTextNode(
      "*,*::before,*::after{-webkit-transition:none!important;-moz-transition:none!important;-o-transition:none!important;-ms-transition:none!important;transition:none!important}",
    ),
  );
  document.head.appendChild(css);

  return () => {
    window.getComputedStyle(document.body);
    setTimeout(() => {
      document.head.removeChild(css);
    }, 1);
  };
}

function ThemeProviderImpl({
  forcedTheme,
  disableTransitionOnChange: disableTransitions = false,
  enableSystem = themeConfig.enableSystem,
  enableColorScheme = themeConfig.enableColorScheme,
  storageKey = themeConfig.storageKey,
  themes = defaultThemes,
  defaultTheme = themeConfig.defaultTheme,
  attribute = themeConfig.attribute,
  value,
  children,
  nonce,
}: ThemeProviderProps) {
  const [theme, setThemeState] = React.useState(() =>
    getTheme(storageKey, defaultTheme),
  );
  const [resolvedTheme, setResolvedTheme] = React.useState(() =>
    theme === "system" ? getSystemTheme() : theme,
  );
  const attrs = !value ? themes : Object.values(value);

  const applyTheme = React.useCallback(
    (nextTheme: string) => {
      if (!nextTheme) return;

      let resolved = nextTheme;
      if (nextTheme === "system" && enableSystem) {
        resolved = getSystemTheme();
      }

      const name = value ? value[resolved] : resolved;
      const enable = disableTransitions ? disableTransitionOnChange(nonce) : null;
      const root = document.documentElement;

      const handleAttribute = (attr: string) => {
        if (attr === "class") {
          root.classList.remove(...attrs);
          if (name) root.classList.add(name);
        } else if (attr.startsWith("data-")) {
          if (name) {
            root.setAttribute(attr, name);
          } else {
            root.removeAttribute(attr);
          }
        }
      };

      if (Array.isArray(attribute)) {
        attribute.forEach(handleAttribute);
      } else {
        handleAttribute(attribute);
      }

      if (enableColorScheme) {
        const fallback = colorSchemes.includes(defaultTheme) ? defaultTheme : null;
        const colorScheme = colorSchemes.includes(resolved) ? resolved : fallback;
        root.style.colorScheme = colorScheme ?? "";
      }

      enable?.();
    },
    [
      attribute,
      attrs,
      defaultTheme,
      disableTransitions,
      enableColorScheme,
      enableSystem,
      nonce,
      value,
    ],
  );

  const setTheme = React.useCallback<UseThemeProps["setTheme"]>(
    (nextTheme) => {
      setThemeState((currentTheme) => {
        const updatedTheme =
          typeof nextTheme === "function" ? nextTheme(currentTheme) : nextTheme;

        try {
          localStorage.setItem(storageKey, updatedTheme);
        } catch {
          // localStorage may be unavailable
        }

        return updatedTheme;
      });
    },
    [storageKey],
  );

  const handleMediaQuery = React.useCallback(
    (event: MediaQueryListEvent | MediaQueryList) => {
      const resolved = getSystemTheme(event);
      setResolvedTheme(resolved);

      if (theme === "system" && enableSystem && !forcedTheme) {
        applyTheme("system");
      }
    },
    [applyTheme, enableSystem, forcedTheme, theme],
  );

  React.useEffect(() => {
    const media = window.matchMedia(MEDIA);
    const listener = (event: MediaQueryListEvent) => handleMediaQuery(event);

    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, [handleMediaQuery]);

  React.useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== storageKey) return;

      if (!event.newValue) {
        setTheme(defaultTheme);
        return;
      }

      setThemeState(event.newValue);
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [defaultTheme, setTheme, storageKey]);

  React.useEffect(() => {
    applyTheme(forcedTheme ?? theme);
  }, [applyTheme, forcedTheme, theme]);

  const providerValue = React.useMemo<UseThemeProps>(
    () => ({
      theme,
      setTheme,
      forcedTheme,
      resolvedTheme: theme === "system" ? resolvedTheme : theme,
      themes: enableSystem ? [...themes, "system"] : themes,
      systemTheme: enableSystem ? (resolvedTheme as "dark" | "light") : undefined,
    }),
    [enableSystem, forcedTheme, resolvedTheme, setTheme, theme, themes],
  );

  return (
    <ThemeContext.Provider value={providerValue}>{children}</ThemeContext.Provider>
  );
}

export function ThemeProvider(props: ThemeProviderProps) {
  const context = React.useContext(ThemeContext);

  if (context) {
    return <>{props.children}</>;
  }

  return <ThemeProviderImpl {...props} />;
}
