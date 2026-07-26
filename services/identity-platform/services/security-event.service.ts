/**
 * Enterprise Identity Platform — security events service.
 */

import { AuditAction } from "@/lib/generated/prisma";
import type {
  CreateSecurityEventInput,
  IIdentityStore,
  IdentityResult,
  ISecurityEventService,
  SecurityEventQuery,
} from "@/types/identity-platform";
import { identityFailure, identitySuccess } from "@/types/identity-platform";

export function createSecurityEventService(store: IIdentityStore): ISecurityEventService {
  return {
    async record(input: CreateSecurityEventInput & { context?: import("@/types/identity-platform").RequestContext }) {
      const { context, ...rest } = input;
      return store.securityEvents.record({
        ...rest,
        ipAddress: context?.ipAddress ?? rest.ipAddress,
      });
    },

    async list(query: SecurityEventQuery) {
      const result = await store.securityEvents.list(query);
      return identitySuccess(result);
    },

    async resolve(eventId, actorId) {
      const event = await store.securityEvents.resolve(eventId);
      if (!event) {
        return identityFailure("NOT_FOUND", "Security event not found.");
      }

      await store.auditLogs.record({
        actorId,
        action: AuditAction.UPDATE,
        resourceType: "security_event",
        resourceId: eventId,
        metadata: { resolved: true },
      });

      return identitySuccess(event);
    },
  };
}
