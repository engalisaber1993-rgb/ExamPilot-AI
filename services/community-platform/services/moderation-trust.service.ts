/**
 * Enterprise Learning Community Platform — moderation, reporting, rules, reputation, verification services.
 */

import type {
  ICommunityEventBus,
  ICommunityRulesService,
  ICommunityStore,
  IModerationEngine,
  IModerationService,
  IOfficialAccountService,
  IModeratorRoleService,
  IReportingService,
  IReputationEngine,
  IReputationService,
  IVerificationService,
} from "@/types/community-platform";
import { CommunityEventType, ModerationStatus, VerificationStatus } from "@/types/community-platform";

import {
  createCommunityRule,
  createContentReport,
  createModerationItem,
  createModeratorRole,
  createOfficialAccount,
  createReputationRecord,
  createVerificationRequest,
} from "../factory/community.factory";
import { generateEventId, notFound, nowIso, success } from "../utils/community.utils";

type ModerationServiceDeps = {
  store: ICommunityStore;
  moderationEngine: IModerationEngine;
  eventBus?: ICommunityEventBus;
};

export function createReportingService(deps: ModerationServiceDeps): IReportingService {
  const { store, eventBus } = deps;

  return {
    async submit(input) {
      const report = await store.reports.save(createContentReport(input));
      await eventBus?.publish({
        eventId: generateEventId(),
        type: CommunityEventType.REPORT_SUBMITTED,
        timestamp: nowIso(),
        reportId: report.id,
        reporterId: report.reporterId,
        targetId: report.targetId,
      });
      return success(report);
    },
    async list(query) {
      return success(await store.reports.list(query));
    },
  };
}

export function createModerationService(deps: ModerationServiceDeps): IModerationService {
  const { store, moderationEngine, eventBus } = deps;

  return {
    async enqueue(input) {
      const priority = moderationEngine.computePriority(input.entityType, input.reason);
      const item = await store.moderation.save({ ...createModerationItem(input), priority });
      await eventBus?.publish({
        eventId: generateEventId(),
        type: CommunityEventType.MODERATION_QUEUED,
        timestamp: nowIso(),
        itemId: item.id,
        entityType: item.entityType,
        entityId: item.entityId,
      });
      return success(item);
    },
    async assign(itemId, moderatorId) {
      const item = await store.moderation.findById(itemId);
      if (!item) return notFound("ModerationItem", itemId);
      return success(await store.moderation.save({
        ...item,
        assignedModeratorId: moderatorId,
        status: ModerationStatus.IN_REVIEW,
        updatedAt: nowIso(),
      }));
    },
    async approve(itemId, moderatorId, notes) {
      const item = await store.moderation.findById(itemId);
      if (!item) return notFound("ModerationItem", itemId);
      const resolved = await store.moderation.save({
        ...item,
        status: ModerationStatus.APPROVED,
        assignedModeratorId: moderatorId,
        notes,
        updatedAt: nowIso(),
      });
      await eventBus?.publish({
        eventId: generateEventId(),
        type: CommunityEventType.MODERATION_RESOLVED,
        timestamp: nowIso(),
        itemId,
        status: resolved.status,
      });
      return success(resolved);
    },
    async reject(itemId, moderatorId, notes) {
      const item = await store.moderation.findById(itemId);
      if (!item) return notFound("ModerationItem", itemId);
      const resolved = await store.moderation.save({
        ...item,
        status: ModerationStatus.REJECTED,
        assignedModeratorId: moderatorId,
        notes,
        updatedAt: nowIso(),
      });
      await eventBus?.publish({
        eventId: generateEventId(),
        type: CommunityEventType.MODERATION_RESOLVED,
        timestamp: nowIso(),
        itemId,
        status: resolved.status,
      });
      return success(resolved);
    },
    async list(query) {
      return success(await store.moderation.list(query));
    },
    async detectSpam(contentId, body) {
      const result = moderationEngine.evaluateSpam(body);
      return success({ ...result, contentId });
    },
  };
}

export function createCommunityRulesService(store: ICommunityStore): ICommunityRulesService {
  return {
    async create(input) {
      return success(await store.communityRules.save(createCommunityRule(input)));
    },
    async update(id, patch) {
      const existing = await store.communityRules.findById(id);
      if (!existing) return notFound("CommunityRule", id);
      return success(await store.communityRules.save({ ...existing, ...patch, updatedAt: nowIso() }));
    },
    async list(query) {
      return success(await store.communityRules.list(query));
    },
  };
}

export function createReputationService(deps: {
  store: ICommunityStore;
  reputationEngine: IReputationEngine;
}): IReputationService {
  const { store, reputationEngine } = deps;

  return {
    async getByUserId(userId) {
      let record = await store.reputation.findByUserId(userId);
      if (!record) {
        record = await store.reputation.save(createReputationRecord(userId));
      }
      return success(record);
    },
    async recalculate(userId) {
      const record = (await store.reputation.findByUserId(userId)) ?? createReputationRecord(userId);
      const score = reputationEngine.computeScore(record.breakdown);
      const trustScore = reputationEngine.computeTrustScore(record, []);
      const expertLevel = reputationEngine.resolveExpertLevel(score, 0);
      return success(await store.reputation.save({
        ...record,
        score,
        trustScore,
        expertLevel,
        lastCalculatedAt: nowIso(),
        updatedAt: nowIso(),
      }));
    },
    async adjust(userId, delta, reason) {
      const record = (await store.reputation.findByUserId(userId)) ?? createReputationRecord(userId);
      const breakdown = { ...record.breakdown, [reason]: (record.breakdown[reason] ?? 0) + delta };
      const score = reputationEngine.computeScore(breakdown);
      return success(await store.reputation.save({
        ...record,
        breakdown,
        score,
        lastCalculatedAt: nowIso(),
        updatedAt: nowIso(),
      }));
    },
  };
}

export function createVerificationService(deps: {
  store: ICommunityStore;
  eventBus?: ICommunityEventBus;
}): IVerificationService {
  const { store } = deps;

  return {
    async request(input) {
      return success(await store.verification.save(createVerificationRequest(input)));
    },
    async approve(requestId, reviewerId) {
      const request = await store.verification.findById(requestId);
      if (!request) return notFound("VerificationRequest", requestId);
      return success(await store.verification.save({
        ...request,
        status: VerificationStatus.VERIFIED,
        reviewerId,
        updatedAt: nowIso(),
      }));
    },
    async reject(requestId, reviewerId, notes) {
      const request = await store.verification.findById(requestId);
      if (!request) return notFound("VerificationRequest", requestId);
      return success(await store.verification.save({
        ...request,
        status: VerificationStatus.REJECTED,
        reviewerId,
        notes,
        updatedAt: nowIso(),
      }));
    },
    async list(query) {
      return success(await store.verification.list(query));
    },
  };
}

export function createOfficialAccountService(store: ICommunityStore): IOfficialAccountService {
  return {
    async designate(input) {
      return success(await store.officialAccounts.save(createOfficialAccount(input)));
    },
    async revoke(id) {
      const account = await store.officialAccounts.findById(id);
      if (!account) return notFound("OfficialAccount", id);
      return success(await store.officialAccounts.save({ ...account, isActive: false, updatedAt: nowIso() }));
    },
    async list(query) {
      return success(await store.officialAccounts.list(query));
    },
  };
}

export function createModeratorRoleService(store: ICommunityStore): IModeratorRoleService {
  return {
    async assign(input) {
      return success(await store.moderatorRoles.save(createModeratorRole(input)));
    },
    async revoke(id) {
      const role = await store.moderatorRoles.findById(id);
      if (!role) return notFound("ModeratorRole", id);
      return success(await store.moderatorRoles.save({ ...role, isActive: false, updatedAt: nowIso() }));
    },
    async list(query) {
      return success(await store.moderatorRoles.list(query));
    },
    async hasPermission(userId, permission, communityId) {
      const result = await store.moderatorRoles.list({ userId, communityId, pageSize: 100 });
      const has = result.items.some((r) => r.isActive && r.permissions.includes(permission));
      return success(has);
    },
  };
}
