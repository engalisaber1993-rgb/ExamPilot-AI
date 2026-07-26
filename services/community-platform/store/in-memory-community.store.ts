/**
 * Enterprise Learning Community Platform — in-memory store.
 */

import type { ICommunityStore } from "@/types/community-platform";

import { paginate } from "../utils/community.utils";
import { createGenericStore } from "./generic-store.helpers";

export function createInMemoryCommunityStore(): ICommunityStore {
  const profiles = createGenericStore<import("@/types/community-platform").CommunityProfile>();
  const organizationProfiles = createGenericStore<import("@/types/community-platform").OrganizationProfile>();
  const follows = createGenericStore<import("@/types/community-platform").FollowRelation>();
  const communities = createGenericStore<import("@/types/community-platform").Community>();
  const members = createGenericStore<import("@/types/community-platform").CommunityMember>();
  const posts = createGenericStore<import("@/types/community-platform").Post>();
  const questions = createGenericStore<import("@/types/community-platform").Question>();
  const answers = createGenericStore<import("@/types/community-platform").Answer>();
  const discussions = createGenericStore<import("@/types/community-platform").Discussion>();
  const comments = createGenericStore<import("@/types/community-platform").Comment>();
  const replies = createGenericStore<import("@/types/community-platform").Reply>();
  const reactions = createGenericStore<import("@/types/community-platform").Reaction>();
  const bookmarks = createGenericStore<import("@/types/community-platform").CommunityBookmark>();
  const hashtags = createGenericStore<import("@/types/community-platform").Hashtag>();
  const mentions = createGenericStore<import("@/types/community-platform").Mention>();
  const notifications = createGenericStore<import("@/types/community-platform").CommunityNotification>();
  const activityFeed = createGenericStore<import("@/types/community-platform").ActivityFeedItem>();
  const conversations = createGenericStore<import("@/types/community-platform").Conversation>();
  const messages = createGenericStore<import("@/types/community-platform").DirectMessage>();
  const liveStudyRooms = createGenericStore<import("@/types/community-platform").LiveStudyRoom>();
  const achievementDefs = createGenericStore<import("@/types/community-platform").AchievementDefinition>();
  const userAchievements = createGenericStore<import("@/types/community-platform").UserAchievement>();
  const badgeDefs = createGenericStore<import("@/types/community-platform").BadgeDefinition>();
  const userBadges = createGenericStore<import("@/types/community-platform").UserBadge>();
  const leaderboard = createGenericStore<import("@/types/community-platform").LeaderboardEntry & { id: string }>();
  const learningShares = createGenericStore<import("@/types/community-platform").LearningShare>();
  const studySessions = createGenericStore<import("@/types/community-platform").StudySession>();
  const peerReviews = createGenericStore<import("@/types/community-platform").PeerReview>();
  const votes = createGenericStore<import("@/types/community-platform").ContentVote>();
  const verifiedContributors = createGenericStore<import("@/types/community-platform").VerifiedContributor>();
  const reports = createGenericStore<import("@/types/community-platform").ContentReport>();
  const moderation = createGenericStore<import("@/types/community-platform").ModerationQueueItem>();
  const communityRules = createGenericStore<import("@/types/community-platform").CommunityRule>();
  const reputation = createGenericStore<import("@/types/community-platform").ReputationRecord>();
  const verification = createGenericStore<import("@/types/community-platform").VerificationRequest>();
  const officialAccounts = createGenericStore<import("@/types/community-platform").OfficialAccount>();
  const moderatorRoles = createGenericStore<import("@/types/community-platform").ModeratorRole>();
  const searchIndex = createGenericStore<import("@/types/community-platform").SearchDocument>();

  return {
    profiles: {
      save: (p) => profiles.save(p),
      findById: (id) => profiles.findById(id),
      findByUserId: async (userId) => profiles.findOne((p) => p.userId === userId),
      findBySlug: async (slug) => profiles.findOne((p) => p.slug === slug),
      list: async (query) => paginate(profiles.filter((p) => {
        if (query?.profileType && p.profileType !== query.profileType) return false;
        if (query?.userId && p.userId !== query.userId) return false;
        if (query?.isVerified !== undefined && p.isVerified !== query.isVerified) return false;
        if (query?.search && !p.displayName.toLowerCase().includes(query.search.toLowerCase())) return false;
        return true;
      }), query),
    },
    organizationProfiles: {
      save: (p) => organizationProfiles.save(p),
      findById: (id) => organizationProfiles.findById(id),
      findBySlug: async (slug) => organizationProfiles.findOne((p) => p.slug === slug),
      list: async (query) => paginate(organizationProfiles.listAll(), query),
    },
    follows: {
      save: (r) => follows.save(r),
      findById: (id) => follows.findById(id),
      findByPair: async (followerId, followingId) =>
        follows.findOne((r) => r.followerId === followerId && r.followingId === followingId),
      list: async (query) => paginate(follows.filter((r) => {
        if (query?.followerId && r.followerId !== query.followerId) return false;
        if (query?.followingId && r.followingId !== query.followingId) return false;
        return true;
      }), query),
      delete: (id) => follows.delete(id),
    },
    communities: {
      save: (c) => communities.save(c),
      findById: (id) => communities.findById(id),
      findBySlug: async (slug) => communities.findOne((c) => c.slug === slug),
      list: async (query) => paginate(communities.filter((c) => {
        if (query?.communityType && c.communityType !== query.communityType) return false;
        if (query?.ownerId && c.ownerId !== query.ownerId) return false;
        if (query?.search && !c.name.toLowerCase().includes(query.search.toLowerCase())) return false;
        return true;
      }), query),
    },
    members: {
      save: (m) => members.save(m),
      findById: (id) => members.findById(id),
      findByPair: async (communityId, userId) =>
        members.findOne((m) => m.communityId === communityId && m.userId === userId),
      list: async (query) => paginate(members.filter((m) => {
        if (m.communityId !== query.communityId) return false;
        if (query.userId && m.userId !== query.userId) return false;
        if (query.role && m.role !== query.role) return false;
        return true;
      }), query),
      delete: (id) => members.delete(id),
    },
    posts: {
      save: (p) => posts.save(p),
      findById: (id) => posts.findById(id),
      list: async (query) => paginate(posts.filter((p) => {
        if (query?.authorId && p.authorId !== query.authorId) return false;
        if (query?.communityId && p.communityId !== query.communityId) return false;
        if (query?.status && p.status !== query.status) return false;
        return true;
      }), query),
    },
    questions: {
      save: (q) => questions.save(q),
      findById: (id) => questions.findById(id),
      list: async (query) => paginate(questions.filter((q) => {
        if (query?.authorId && q.authorId !== query.authorId) return false;
        if (query?.communityId && q.communityId !== query.communityId) return false;
        return true;
      }), query),
    },
    answers: {
      save: (a) => answers.save(a),
      findById: (id) => answers.findById(id),
      listByQuestion: async (questionId) => answers.filter((a) => a.questionId === questionId),
      list: async (query) => paginate(answers.filter((a) => {
        if (query?.authorId && a.authorId !== query.authorId) return false;
        return true;
      }), query),
    },
    discussions: {
      save: (d) => discussions.save(d),
      findById: (id) => discussions.findById(id),
      list: async (query) => paginate(discussions.filter((d) => {
        if (query?.authorId && d.authorId !== query.authorId) return false;
        if (query?.communityId && d.communityId !== query.communityId) return false;
        return true;
      }), query),
    },
    comments: {
      save: (c) => comments.save(c),
      findById: (id) => comments.findById(id),
      list: async (query) => paginate(comments.filter((c) => {
        if (query?.targetId && c.targetId !== query.targetId) return false;
        if (query?.targetType && c.targetType !== query.targetType) return false;
        if (query?.authorId && c.authorId !== query.authorId) return false;
        return true;
      }), query),
    },
    replies: {
      save: (r) => replies.save(r),
      findById: (id) => replies.findById(id),
      list: async (query) => paginate(replies.filter((r) => r.commentId === query.commentId), query),
    },
    reactions: {
      save: (r) => reactions.save(r),
      findById: (id) => reactions.findById(id),
      findByUserAndTarget: async (userId, targetType, targetId) =>
        reactions.findOne((r) => r.userId === userId && r.targetType === targetType && r.targetId === targetId),
      list: async (query) => paginate(reactions.filter((r) => {
        if (query?.userId && r.userId !== query.userId) return false;
        if (query?.targetId && r.targetId !== query.targetId) return false;
        return true;
      }), query),
      delete: (id) => reactions.delete(id),
    },
    bookmarks: {
      save: (b) => bookmarks.save(b),
      findByUserAndTarget: async (userId, targetType, targetId) =>
        bookmarks.findOne((b) => b.userId === userId && b.targetType === targetType && b.targetId === targetId),
      list: async (query) => paginate(bookmarks.filter((b) => b.userId === query.userId), query),
      delete: (id) => bookmarks.delete(id),
    },
    hashtags: {
      save: (h) => hashtags.save(h),
      findById: (id) => hashtags.findById(id),
      findByTag: async (tag) => hashtags.findOne((h) => h.tag === tag),
      list: async (query) => paginate(hashtags.listAll(), query),
    },
    mentions: {
      save: (m) => mentions.save(m),
      findById: (id) => mentions.findById(id),
      list: async (query) => paginate(mentions.filter((m) => {
        if (m.mentionedUserId !== query.mentionedUserId) return false;
        if (query.isRead !== undefined && m.isRead !== query.isRead) return false;
        return true;
      }), query),
    },
    notifications: {
      save: (n) => notifications.save(n),
      findById: (id) => notifications.findById(id),
      list: async (query) => paginate(notifications.filter((n) => {
        if (n.userId !== query.userId) return false;
        if (query.isRead !== undefined && n.isRead !== query.isRead) return false;
        if (query.notificationType && n.notificationType !== query.notificationType) return false;
        return true;
      }), query),
    },
    activityFeed: {
      save: (a) => activityFeed.save(a),
      findById: (id) => activityFeed.findById(id),
      list: async (query) => paginate(activityFeed.filter((a) => {
        if (query?.userId && a.userId !== query.userId) return false;
        return true;
      }), query),
    },
    conversations: {
      save: (c) => conversations.save(c),
      findById: (id) => conversations.findById(id),
      list: async (query) => paginate(conversations.filter((c) =>
        c.participantIds.includes(query.participantId)
      ), query),
    },
    messages: {
      save: (m) => messages.save(m),
      findById: (id) => messages.findById(id),
      list: async (query) => paginate(messages.filter((m) => m.conversationId === query.conversationId), query),
    },
    liveStudyRooms: {
      save: (r) => liveStudyRooms.save(r),
      findById: (id) => liveStudyRooms.findById(id),
      list: async (query) => paginate(liveStudyRooms.listAll(), query),
    },
    achievements: {
      saveDefinition: (d) => achievementDefs.save(d),
      saveUserAchievement: (r) => userAchievements.save(r),
      findDefinitionById: (id) => achievementDefs.findById(id),
      listDefinitions: async (query) => paginate(achievementDefs.listAll(), query),
      listUserAchievements: async (userId) => userAchievements.filter((a) => a.userId === userId),
    },
    badges: {
      saveDefinition: (d) => badgeDefs.save(d),
      saveUserBadge: (r) => userBadges.save(r),
      findDefinitionById: (id) => badgeDefs.findById(id),
      listDefinitions: async (query) => paginate(badgeDefs.listAll(), query),
      listUserBadges: async (userId) => userBadges.filter((b) => b.userId === userId),
    },
    leaderboard: {
      save: (e) => leaderboard.save(e),
      list: async (query) => paginate(leaderboard.filter((e) => e.period === query.period), query),
    },
    learningShares: {
      save: (s) => learningShares.save(s),
      findById: (id) => learningShares.findById(id),
      list: async (query) => paginate(learningShares.filter((s) => {
        if (query?.authorId && s.authorId !== query.authorId) return false;
        if (query?.shareType && s.shareType !== query.shareType) return false;
        return true;
      }), query),
    },
    studySessions: {
      save: (s) => studySessions.save(s),
      findById: (id) => studySessions.findById(id),
      list: async (query) => paginate(studySessions.filter((s) => {
        if (query?.hostId && s.hostId !== query.hostId) return false;
        if (query?.status && s.status !== query.status) return false;
        return true;
      }), query),
    },
    peerReviews: {
      save: (r) => peerReviews.save(r),
      findById: (id) => peerReviews.findById(id),
      list: async (query) => paginate(peerReviews.filter((r) => {
        if (query?.reviewerId && r.reviewerId !== query.reviewerId) return false;
        if (query?.requesterId && r.requesterId !== query.requesterId) return false;
        if (query?.status && r.status !== query.status) return false;
        return true;
      }), query),
    },
    votes: {
      save: (v) => votes.save(v),
      findByUserAndTarget: async (userId, targetId) =>
        votes.findOne((v) => v.userId === userId && v.targetId === targetId),
      list: async (query) => paginate(votes.filter((v) => {
        if (query?.userId && v.userId !== query.userId) return false;
        if (query?.targetId && v.targetId !== query.targetId) return false;
        return true;
      }), query),
      delete: (id) => votes.delete(id),
    },
    verifiedContributors: {
      save: (c) => verifiedContributors.save(c),
      findById: (id) => verifiedContributors.findById(id),
      findByUserId: async (userId) => verifiedContributors.findOne((c) => c.userId === userId),
      list: async (query) => paginate(verifiedContributors.listAll(), query),
    },
    reports: {
      save: (r) => reports.save(r),
      findById: (id) => reports.findById(id),
      list: async (query) => paginate(reports.filter((r) => {
        if (query?.status && r.status !== query.status) return false;
        if (query?.reporterId && r.reporterId !== query.reporterId) return false;
        return true;
      }), query),
    },
    moderation: {
      save: (i) => moderation.save(i),
      findById: (id) => moderation.findById(id),
      list: async (query) => paginate(moderation.filter((i) => {
        if (query?.status && i.status !== query.status) return false;
        if (query?.assignedModeratorId && i.assignedModeratorId !== query.assignedModeratorId) return false;
        return true;
      }), query),
    },
    communityRules: {
      save: (r) => communityRules.save(r),
      findById: (id) => communityRules.findById(id),
      list: async (query) => paginate(communityRules.filter((r) => {
        if (query?.communityId && r.communityId !== query.communityId) return false;
        if (query?.isGlobal !== undefined && r.isGlobal !== query.isGlobal) return false;
        if (query?.isActive !== undefined && r.isActive !== query.isActive) return false;
        return true;
      }), query),
    },
    reputation: {
      save: (r) => reputation.save(r),
      findByUserId: async (userId) => reputation.findOne((r) => r.userId === userId),
      list: async (query) => paginate(reputation.listAll(), query),
    },
    verification: {
      save: (r) => verification.save(r),
      findById: (id) => verification.findById(id),
      list: async (query) => paginate(verification.filter((r) => {
        if (query?.userId && r.userId !== query.userId) return false;
        if (query?.status && r.status !== query.status) return false;
        return true;
      }), query),
    },
    officialAccounts: {
      save: (a) => officialAccounts.save(a),
      findById: (id) => officialAccounts.findById(id),
      findByUserId: async (userId) => officialAccounts.findOne((a) => a.userId === userId),
      list: async (query) => paginate(officialAccounts.listAll(), query),
    },
    moderatorRoles: {
      save: (r) => moderatorRoles.save(r),
      findById: (id) => moderatorRoles.findById(id),
      list: async (query) => paginate(moderatorRoles.filter((r) => {
        if (query?.userId && r.userId !== query.userId) return false;
        if (query?.communityId && r.communityId !== query.communityId) return false;
        return true;
      }), query),
    },
    searchIndex: {
      save: (d) => searchIndex.save(d),
      findByEntityId: async (entityId) => searchIndex.findOne((d) => d.entityId === entityId),
      listAll: async () => searchIndex.listAll(),
      delete: async (entityId) => {
        const doc = await searchIndex.findOne((d) => d.entityId === entityId);
        return doc ? searchIndex.delete(doc.id) : false;
      },
    },
  };
}

export const inMemoryCommunityStore = createInMemoryCommunityStore();
