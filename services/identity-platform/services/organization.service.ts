/**
 * Enterprise Identity Platform — organization / multi-tenant service.
 */

import { AuditAction } from "@/lib/generated/prisma";
import type {
  IIdentityStore,
  IdentityResult,
  IOrganizationService,
  OrganizationQuery,
  RequestContext,
} from "@/types/identity-platform";
import { identityFailure, identitySuccess } from "@/types/identity-platform";
import { slugify } from "@/services/identity-platform/utils/identity.utils";

export function createOrganizationService(store: IIdentityStore): IOrganizationService {
  return {
    async create(input, context) {
      const slug = input.slug || slugify(input.name);
      const existing = await store.organizations.findBySlug(slug);
      if (existing) {
        return identityFailure("VALIDATION_ERROR", "Organization slug already exists.");
      }

      const org = await store.organizations.create({
        ...input,
        slug,
      });

      await store.auditLogs.record({
        actorId: input.ownerUserId,
        action: AuditAction.CREATE,
        resourceType: "organization",
        resourceId: org.id,
        organizationId: org.id,
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
        platform: context.platform,
      });

      return identitySuccess(org);
    },

    async getById(id) {
      const org = await store.organizations.findById(id);
      if (!org) {
        return identityFailure("ORG_NOT_FOUND", "Organization not found.");
      }
      return identitySuccess(org);
    },

    async list(query: OrganizationQuery) {
      const result = await store.organizations.list(query);
      return identitySuccess(result);
    },

    async addMember(organizationId, userId, roleSlug, context) {
      const org = await store.organizations.findById(organizationId);
      if (!org) {
        return identityFailure("ORG_NOT_FOUND", "Organization not found.");
      }

      if (org.maxSeats !== null) {
        const count = await store.organizations.countMembers(organizationId);
        if (count >= org.maxSeats) {
          return identityFailure("ORG_SEAT_LIMIT", "Organization seat limit reached.");
        }
      }

      const member = await store.organizations.addMember({
        organizationId,
        userId,
        roleSlug,
      });

      await store.auditLogs.record({
        actorId: context.ipAddress ? userId : userId,
        action: AuditAction.CREATE,
        resourceType: "organization_member",
        resourceId: member.id,
        organizationId,
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
        platform: context.platform,
      });

      return identitySuccess(member);
    },

    async removeMember(organizationId, userId, context) {
      const removed = await store.organizations.removeMember(organizationId, userId);
      if (!removed) {
        return identityFailure("NOT_FOUND", "Organization member not found.");
      }

      await store.auditLogs.record({
        actorId: userId,
        action: AuditAction.DELETE,
        resourceType: "organization_member",
        resourceId: userId,
        organizationId,
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
        platform: context.platform,
      });

      return identitySuccess(undefined);
    },
  };
}
