/**
 * Enterprise Identity Platform — audit log service.
 */

import type {
  AuditLogQuery,
  CreateAuditLogInput,
  IAuditLogService,
  IIdentityStore,
  IdentityResult,
} from "@/types/identity-platform";
import { identitySuccess } from "@/types/identity-platform";

export function createAuditLogService(store: IIdentityStore): IAuditLogService {
  return {
    async record(input: CreateAuditLogInput & { context?: import("@/types/identity-platform").RequestContext }) {
      const { context, ...rest } = input;
      return store.auditLogs.record({
        ...rest,
        ipAddress: context?.ipAddress ?? rest.ipAddress,
        userAgent: context?.userAgent ?? rest.userAgent,
        platform: context?.platform ?? rest.platform,
      });
    },

    async list(query: AuditLogQuery) {
      const result = await store.auditLogs.list(query);
      return identitySuccess(result);
    },
  };
}
