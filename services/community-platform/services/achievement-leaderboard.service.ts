/**
 * Enterprise Learning Community Platform — achievement, badge, leaderboard services.
 */

import type {
  IAchievementEngine,
  IAchievementService,
  IBadgeService,
  ICommunityEventBus,
  ICommunityStore,
  ILeaderboardService,
  IReputationEngine,
} from "@/types/community-platform";
import { CommunityEventType, LeaderboardPeriod } from "@/types/community-platform";

import {
  createAchievementDefinition,
  createBadgeDefinition,
  createUserAchievement,
  createUserBadge,
} from "../factory/community.factory";
import { generateEventId, notFound, nowIso, success } from "../utils/community.utils";

type AchievementServiceDeps = {
  store: ICommunityStore;
  achievementEngine: IAchievementEngine;
  eventBus?: ICommunityEventBus;
};

export function createAchievementService(deps: AchievementServiceDeps): IAchievementService {
  const { store, achievementEngine, eventBus } = deps;

  return {
    async define(input) {
      return success(await store.achievements.saveDefinition(createAchievementDefinition(input)));
    },
    async award(userId, achievementId) {
      const def = await store.achievements.findDefinitionById(achievementId);
      if (!def) return notFound("Achievement", achievementId);
      const record = await store.achievements.saveUserAchievement(createUserAchievement(userId, achievementId));
      await eventBus?.publish({
        eventId: generateEventId(),
        type: CommunityEventType.ACHIEVEMENT_EARNED,
        timestamp: nowIso(),
        userId,
        achievementId,
      });
      void achievementEngine.computeXpReward("post");
      return success(record);
    },
    async listDefinitions(query) {
      return success(await store.achievements.listDefinitions(query));
    },
    async listUserAchievements(userId) {
      return success(await store.achievements.listUserAchievements(userId));
    },
  };
}

export function createBadgeService(deps: AchievementServiceDeps): IBadgeService {
  const { store, eventBus } = deps;

  return {
    async define(input) {
      return success(await store.badges.saveDefinition(createBadgeDefinition(input)));
    },
    async award(userId, badgeId) {
      const record = await store.badges.saveUserBadge(createUserBadge(userId, badgeId));
      await eventBus?.publish({
        eventId: generateEventId(),
        type: CommunityEventType.BADGE_AWARDED,
        timestamp: nowIso(),
        userId,
        badgeId,
      });
      return success(record);
    },
    async listUserBadges(userId) {
      return success(await store.badges.listUserBadges(userId));
    },
  };
}

type LeaderboardServiceDeps = {
  store: ICommunityStore;
  reputationEngine: IReputationEngine;
};

export function createLeaderboardService(deps: LeaderboardServiceDeps): ILeaderboardService {
  const { store, reputationEngine } = deps;

  return {
    async getRankings(query) {
      return success(await store.leaderboard.list(query));
    },
    async getUserRank(userId, period) {
      const result = await store.leaderboard.list({ period, pageSize: 1000 });
      const entry = result.items.find((e) => e.userId === userId) ?? null;
      return success(entry);
    },
    async refresh(period) {
      const profiles = await store.profiles.list({ pageSize: 1000 });
      let count = 0;
      for (const [index, profile] of profiles.items.entries()) {
        await store.leaderboard.save({
          id: profile.userId,
          userId: profile.userId,
          displayName: profile.displayName,
          avatarUrl: profile.avatarUrl,
          rank: index + 1,
          score: profile.reputationScore,
          xp: profile.xpSnapshot.totalXp,
          expertLevel: reputationEngine.resolveExpertLevel(profile.reputationScore, profile.xpSnapshot.totalXp),
          period: period ?? LeaderboardPeriod.ALL_TIME,
        });
        count++;
      }
      return success(count);
    },
  };
}
