/**
 * Main navigation items for the learner app shell.
 * Admin navigation will live in constants/admin-navigation.ts when built.
 */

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
import { ROUTES } from "./routes";

export type NavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  description?: string;
};

export const mainNavItems: NavItem[] = [
  {
    title: "Dashboard",
    href: ROUTES.home,
    icon: LayoutDashboard,
    description: "Overview & progress",
  },
  {
    title: "Study",
    href: ROUTES.study,
    icon: BookOpen,
    description: "Learn CFM topics",
  },
  {
    title: "Practice",
    href: ROUTES.practice,
    icon: PenLine,
    description: "Topic-based questions",
  },
  {
    title: "Mock Exams",
    href: ROUTES.mockExams,
    icon: ClipboardList,
    description: "Full-length simulations",
  },
  {
    title: "AI Tutor",
    href: ROUTES.aiTutor,
    icon: Bot,
    description: "Instant explanations",
  },
  {
    title: "AI Mentor",
    href: ROUTES.aiMentor,
    icon: Sparkles,
    description: "Personalized guidance",
  },
  {
    title: "Mistake Bank",
    href: ROUTES.mistakeBank,
    icon: AlertCircle,
    description: "Review missed questions",
  },
  {
    title: "Flashcards",
    href: ROUTES.flashcards,
    icon: Layers,
    description: "Spaced repetition",
  },
  {
    title: "Knowledge Map",
    href: ROUTES.knowledgeMap,
    icon: Map,
    description: "Visual topic mastery",
  },
  {
    title: "Analytics",
    href: ROUTES.analytics,
    icon: BarChart3,
    description: "Performance insights",
  },
  {
    title: "Achievements",
    href: ROUTES.achievements,
    icon: Trophy,
    description: "Badges & milestones",
  },
  {
    title: "Study Planner",
    href: ROUTES.studyPlanner,
    icon: CalendarDays,
    description: "Schedule & goals",
  },
  {
    title: "Settings",
    href: ROUTES.settings,
    icon: Settings,
    description: "Preferences",
  },
];
