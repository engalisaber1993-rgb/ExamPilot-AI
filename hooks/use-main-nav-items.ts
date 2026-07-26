"use client";

import { useTranslations } from "next-intl";
import {
  LayoutDashboard,
  BookOpen,
  PenLine,
  ClipboardList,
  Bot,
  Sparkles,
  AlertCircle,
  Layers,
  Map,
  BarChart3,
  Trophy,
  CalendarDays,
  Settings,
  type LucideIcon,
} from "lucide-react";
import { ROUTES } from "@/constants/routes";

export type NavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  description?: string;
  titleKey: string;
  descKey: string;
};

const navConfig: Omit<NavItem, "title" | "description">[] = [
  { href: ROUTES.home, icon: LayoutDashboard, titleKey: "dashboard", descKey: "dashboardDesc" },
  { href: ROUTES.study, icon: BookOpen, titleKey: "study", descKey: "studyDesc" },
  { href: ROUTES.practice, icon: PenLine, titleKey: "practice", descKey: "practiceDesc" },
  { href: ROUTES.mockExams, icon: ClipboardList, titleKey: "mockExams", descKey: "mockExamsDesc" },
  { href: ROUTES.aiTutor, icon: Bot, titleKey: "aiTutor", descKey: "aiTutorDesc" },
  { href: ROUTES.aiMentor, icon: Sparkles, titleKey: "aiMentor", descKey: "aiMentorDesc" },
  { href: ROUTES.mistakeBank, icon: AlertCircle, titleKey: "mistakeBank", descKey: "mistakeBankDesc" },
  { href: ROUTES.flashcards, icon: Layers, titleKey: "flashcards", descKey: "flashcardsDesc" },
  { href: ROUTES.knowledgeMap, icon: Map, titleKey: "knowledgeMap", descKey: "knowledgeMapDesc" },
  { href: ROUTES.analytics, icon: BarChart3, titleKey: "analytics", descKey: "analyticsDesc" },
  { href: ROUTES.achievements, icon: Trophy, titleKey: "achievements", descKey: "achievementsDesc" },
  { href: ROUTES.studyPlanner, icon: CalendarDays, titleKey: "studyPlanner", descKey: "studyPlannerDesc" },
  { href: ROUTES.settings, icon: Settings, titleKey: "settings", descKey: "settingsDesc" },
];

/** Returns localized navigation items for the app shell. */
export function useMainNavItems(): NavItem[] {
  const t = useTranslations("navigation");

  return navConfig.map((item) => ({
    ...item,
    title: t(item.titleKey),
    description: t(item.descKey),
  }));
}
