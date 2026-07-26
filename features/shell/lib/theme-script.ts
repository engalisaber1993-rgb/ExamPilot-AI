import { themeConfig } from "./theme-config";

type ThemeScriptOptions = {
  attribute: string | string[];
  storageKey: string;
  defaultTheme: string;
  forcedTheme?: string | null;
  themes: readonly string[];
  value?: Record<string, string> | null;
  enableSystem: boolean;
  enableColorScheme: boolean;
};

/** Mirrors next-themes 0.4.6 blocking script for use in the root layout head. */
function themeInitScript(
  attribute: string | string[],
  storageKey: string,
  defaultTheme: string,
  forcedTheme: string | null,
  themes: string[],
  value: Record<string, string> | null,
  enableSystem: boolean,
  enableColorScheme: boolean,
) {
  const el = document.documentElement;
  const colorSchemes = ["light", "dark"];

  function updateDOM(theme: string) {
    const attributes = Array.isArray(attribute) ? attribute : [attribute];

    attributes.forEach((attr) => {
      const isClass = attr === "class";
      const classes =
        isClass && value ? themes.map((name) => value[name] || name) : themes;

      if (isClass) {
        el.classList.remove(...classes);
        el.classList.add(value && value[theme] ? value[theme] : theme);
      } else {
        el.setAttribute(attr, theme);
      }
    });

    if (enableColorScheme && colorSchemes.includes(theme)) {
      el.style.colorScheme = theme;
    }
  }

  function getSystemTheme() {
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  if (forcedTheme) {
    updateDOM(forcedTheme);
    return;
  }

  try {
    const themeName = localStorage.getItem(storageKey) || defaultTheme;
    const theme =
      enableSystem && themeName === "system" ? getSystemTheme() : themeName;
    updateDOM(theme);
  } catch {
    // localStorage may be unavailable
  }
}

export function createThemeScriptContent(
  options: ThemeScriptOptions = themeConfig,
): string {
  const args = JSON.stringify([
    options.attribute,
    options.storageKey,
    options.defaultTheme,
    options.forcedTheme ?? null,
    options.themes,
    options.value ?? null,
    options.enableSystem,
    options.enableColorScheme,
  ]).slice(1, -1);

  return `(${themeInitScript.toString()})(${args})`;
}
