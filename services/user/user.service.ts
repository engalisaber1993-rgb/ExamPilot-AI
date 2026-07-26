/**
 * User-related operations (profile, preferences, subscription).
 * Currently backed by mock data; will call auth API + database in production.
 */

import { cfmService } from "@/services/certifications/cfm";
import type { UserProfile } from "@/types";

export const userService = {
  getCurrentUser(): UserProfile {
    return cfmService.getUserProfile();
  },
} as const;
