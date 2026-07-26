/**
 * CFM certification data access layer.
 * Sync getters read from a server-warmed cache; hydration is server-only.
 */

import { cfmDashboardReaders } from "./cfm-cache";

export const cfmService = {
  ...cfmDashboardReaders,
} as const;

export {
  DEFAULT_USER_ID,
  DEMO_USER_EMAIL,
} from "@/lib/constants/demo-user";

export type {
  Topic,
  Activity,
  StudyPlanItem,
  Achievement,
  Flashcard,
  Mistake,
  MockExam,
} from "@/types";
