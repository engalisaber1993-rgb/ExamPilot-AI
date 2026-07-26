export const themeConfig = {
  attribute: "class" as const,
  storageKey: "theme",
  defaultTheme: "dark",
  themes: ["light", "dark"] as const,
  enableSystem: true,
  enableColorScheme: true,
};
