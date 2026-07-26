/**
 * Enterprise Identity Platform — login history service.
 */

import type {
  IIdentityStore,
  IdentityResult,
  ILoginHistoryService,
  LoginHistoryQuery,
  RequestContext,
} from "@/types/identity-platform";
import { identitySuccess } from "@/types/identity-platform";

export function createLoginHistoryService(store: IIdentityStore): ILoginHistoryService {
  return {
    async recordSuccess(email, userId, context) {
      await store.loginHistory.record({
        email,
        userId,
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
        platform: context.platform,
        success: true,
      });
      await store.users.updateLastLogin(userId);
    },

    async recordFailure(email, context, reason, userId) {
      await store.loginHistory.record({
        email,
        userId: userId ?? null,
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
        platform: context.platform,
        success: false,
        failureReason: reason,
      });
    },

    async list(query: LoginHistoryQuery): Promise<IdentityResult<import("@/types/identity-platform").PaginatedResult<import("@/types/identity-platform").LoginAttemptRecord>>> {
      const result = await store.loginHistory.list(query);
      return identitySuccess(result);
    },
  };
}
