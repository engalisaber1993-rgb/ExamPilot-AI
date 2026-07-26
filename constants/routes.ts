/**
 * Application route paths — use these instead of hard-coded strings
 * so refactors and future mobile deep links stay in sync.
 */

export const ROUTES = {
  landing: "/",
  dashboard: "/dashboard",
  /** Authenticated app home — dashboard */
  home: "/dashboard",
  study: "/study",
  practice: "/practice",
  mockExams: "/mock-exams",
  aiTutor: "/ai-tutor",
  aiMentor: "/ai-mentor",
  mistakeBank: "/mistake-bank",
  flashcards: "/flashcards",
  knowledgeMap: "/knowledge-map",
  analytics: "/analytics",
  achievements: "/achievements",
  studyPlanner: "/study-planner",
  settings: "/settings",
  admin: "/admin",
  login: "/login",
  register: "/register",
  verifyEmail: "/verify-email",
} as const;

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES];
