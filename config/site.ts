/**
 * Global site and brand configuration.
 * Used by root layout metadata, marketing pages, and shared UI chrome.
 */

export const siteConfig = {
  name: "ExamPilot AI",
  tagline: "AI Learning",
  description:
    "The world's most advanced AI learning platform for professional certification exam preparation.",
  defaultCertification: "cfm" as const,
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
} as const;
