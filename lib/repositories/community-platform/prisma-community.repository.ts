/**
 * Enterprise Learning Community Platform — Prisma-backed store.
 */

import { PlatformModule } from "@/lib/generated/prisma";
import type {
  AchievementDefinition,
  ActivityFeedItem,
  Answer,
  BadgeDefinition,
  Comment,
  Community,
  CommunityBookmark,
  CommunityMember,
  CommunityNotification,
  CommunityProfile,
  CommunityRule,
  ContentReport,
  ContentVote,
  Conversation,
  DirectMessage,
  Discussion,
  FollowRelation,
  Hashtag,
  ICommunityStore,
  LeaderboardEntry,
  LearningShare,
  LiveStudyRoom,
  Mention,
  ModerationQueueItem,
  ModeratorRole,
  OfficialAccount,
  OrganizationProfile,
  PeerReview,
  Post,
  Question,
  Reaction,
  Reply,
  ReputationRecord,
  SearchDocument,
  StudySession,
  UserAchievement,
  UserBadge,
  VerifiedContributor,
  VerificationRequest,
} from "@/types/community-platform";
import { paginate } from "@/services/community-platform/utils/community.utils";

import { createPrismaEntityCollection, findEntityBySlug } from "../base/entity-collection";

type LeaderboardEntryEntity = LeaderboardEntry & { id: string };

const profiles = createPrismaEntityCollection<CommunityProfile>(
  PlatformModule.COMMUNITY,
  "profile",
  (profile) => ({
    ownerId: profile.userId,
    slug: profile.slug,
    status: profile.isVerified ? "verified" : "unverified",
  })
);
const organizationProfiles = createPrismaEntityCollection<OrganizationProfile>(
  PlatformModule.COMMUNITY,
  "organization_profile",
  (profile) => ({ slug: profile.slug })
);
const follows = createPrismaEntityCollection<FollowRelation>(
  PlatformModule.COMMUNITY,
  "follow",
  (relation) => ({
    ownerId: relation.followerId,
    parentId: relation.followingId,
  })
);
const communities = createPrismaEntityCollection<Community>(
  PlatformModule.COMMUNITY,
  "community",
  (community) => ({
    ownerId: community.ownerId,
    slug: community.slug,
  })
);
const members = createPrismaEntityCollection<CommunityMember>(
  PlatformModule.COMMUNITY,
  "member",
  (member) => ({
    parentId: member.communityId,
    ownerId: member.userId,
    status: member.role,
  })
);
const posts = createPrismaEntityCollection<Post>(
  PlatformModule.COMMUNITY,
  "post",
  (post) => ({
    ownerId: post.authorId,
    parentId: post.communityId,
    status: post.status,
  })
);
const questions = createPrismaEntityCollection<Question>(
  PlatformModule.COMMUNITY,
  "question",
  (question) => ({
    ownerId: question.authorId,
    parentId: question.communityId,
  })
);
const answers = createPrismaEntityCollection<Answer>(
  PlatformModule.COMMUNITY,
  "answer",
  (answer) => ({
    ownerId: answer.authorId,
    parentId: answer.questionId,
  })
);
const discussions = createPrismaEntityCollection<Discussion>(
  PlatformModule.COMMUNITY,
  "discussion",
  (discussion) => ({
    ownerId: discussion.authorId,
    parentId: discussion.communityId,
  })
);
const comments = createPrismaEntityCollection<Comment>(
  PlatformModule.COMMUNITY,
  "comment",
  (comment) => ({
    ownerId: comment.authorId,
    parentId: comment.targetId,
    status: comment.targetType,
  })
);
const replies = createPrismaEntityCollection<Reply>(
  PlatformModule.COMMUNITY,
  "reply",
  (reply) => ({
    ownerId: reply.authorId,
    parentId: reply.commentId,
  })
);
const reactions = createPrismaEntityCollection<Reaction>(
  PlatformModule.COMMUNITY,
  "reaction",
  (reaction) => ({
    ownerId: reaction.userId,
    parentId: reaction.targetId,
    status: reaction.targetType,
  })
);
const bookmarks = createPrismaEntityCollection<CommunityBookmark>(
  PlatformModule.COMMUNITY,
  "bookmark",
  (bookmark) => ({
    ownerId: bookmark.userId,
    parentId: bookmark.targetId,
    status: bookmark.targetType,
  })
);
const hashtags = createPrismaEntityCollection<Hashtag>(
  PlatformModule.COMMUNITY,
  "hashtag",
  (hashtag) => ({ lookupKey: hashtag.tag })
);
const mentions = createPrismaEntityCollection<Mention>(
  PlatformModule.COMMUNITY,
  "mention",
  (mention) => ({
    ownerId: mention.mentionedUserId,
    status: mention.isRead ? "read" : "unread",
  })
);
const notifications = createPrismaEntityCollection<CommunityNotification>(
  PlatformModule.COMMUNITY,
  "notification",
  (notification) => ({
    ownerId: notification.userId,
    status: notification.isRead ? "read" : "unread",
  })
);
const activityFeed = createPrismaEntityCollection<ActivityFeedItem>(
  PlatformModule.COMMUNITY,
  "activity_feed",
  (item) => ({ ownerId: item.userId })
);
const conversations = createPrismaEntityCollection<Conversation>(
  PlatformModule.COMMUNITY,
  "conversation"
);
const messages = createPrismaEntityCollection<DirectMessage>(
  PlatformModule.COMMUNITY,
  "message",
  (message) => ({ parentId: message.conversationId })
);
const liveStudyRooms = createPrismaEntityCollection<LiveStudyRoom>(
  PlatformModule.COMMUNITY,
  "live_study_room"
);
const achievementDefs = createPrismaEntityCollection<AchievementDefinition>(
  PlatformModule.COMMUNITY,
  "achievement_definition"
);
const userAchievements = createPrismaEntityCollection<UserAchievement>(
  PlatformModule.COMMUNITY,
  "user_achievement",
  (achievement) => ({ ownerId: achievement.userId })
);
const badgeDefs = createPrismaEntityCollection<BadgeDefinition>(
  PlatformModule.COMMUNITY,
  "badge_definition"
);
const userBadges = createPrismaEntityCollection<UserBadge>(
  PlatformModule.COMMUNITY,
  "user_badge",
  (badge) => ({ ownerId: badge.userId })
);
const leaderboard = createPrismaEntityCollection<LeaderboardEntryEntity>(
  PlatformModule.COMMUNITY,
  "leaderboard_entry",
  (entry) => ({ status: entry.period })
);
const learningShares = createPrismaEntityCollection<LearningShare>(
  PlatformModule.COMMUNITY,
  "learning_share",
  (share) => ({ ownerId: share.authorId })
);
const studySessions = createPrismaEntityCollection<StudySession>(
  PlatformModule.COMMUNITY,
  "study_session",
  (session) => ({
    ownerId: session.hostId,
    status: session.status,
  })
);
const peerReviews = createPrismaEntityCollection<PeerReview>(
  PlatformModule.COMMUNITY,
  "peer_review",
  (review) => ({
    ownerId: review.reviewerId,
    status: review.status,
  })
);
const votes = createPrismaEntityCollection<ContentVote>(
  PlatformModule.COMMUNITY,
  "vote",
  (vote) => ({
    ownerId: vote.userId,
    parentId: vote.targetId,
  })
);
const verifiedContributors = createPrismaEntityCollection<VerifiedContributor>(
  PlatformModule.COMMUNITY,
  "verified_contributor",
  (contributor) => ({ ownerId: contributor.userId })
);
const reports = createPrismaEntityCollection<ContentReport>(
  PlatformModule.COMMUNITY,
  "report",
  (report) => ({
    ownerId: report.reporterId,
    status: report.status,
  })
);
const moderation = createPrismaEntityCollection<ModerationQueueItem>(
  PlatformModule.COMMUNITY,
  "moderation",
  (item) => ({
    ownerId: item.assignedModeratorId,
    status: item.status,
  })
);
const communityRules = createPrismaEntityCollection<CommunityRule>(
  PlatformModule.COMMUNITY,
  "community_rule",
  (rule) => ({
    parentId: rule.communityId,
    status: rule.isActive ? "active" : "inactive",
  })
);
const reputation = createPrismaEntityCollection<ReputationRecord>(
  PlatformModule.COMMUNITY,
  "reputation",
  (record) => ({ ownerId: record.userId })
);
const verification = createPrismaEntityCollection<VerificationRequest>(
  PlatformModule.COMMUNITY,
  "verification",
  (request) => ({
    ownerId: request.userId,
    status: request.status,
  })
);
const officialAccounts = createPrismaEntityCollection<OfficialAccount>(
  PlatformModule.COMMUNITY,
  "official_account",
  (account) => ({ ownerId: account.userId })
);
const moderatorRoles = createPrismaEntityCollection<ModeratorRole>(
  PlatformModule.COMMUNITY,
  "moderator_role",
  (role) => ({
    ownerId: role.userId,
    parentId: role.communityId,
  })
);
const searchIndex = createPrismaEntityCollection<SearchDocument>(
  PlatformModule.COMMUNITY,
  "search_document",
  (document) => ({ lookupKey: document.entityId })
);

export const prismaCommunityStore: ICommunityStore = {
  profiles: {
    save: (profile) => profiles.save(profile),
    findById: (id) => profiles.findById(id),
    findByUserId: async (userId) => profiles.findOne((profile) => profile.userId === userId),
    findBySlug: async (slug) =>
      findEntityBySlug<CommunityProfile>(PlatformModule.COMMUNITY, "profile", slug),
    list: async (query) =>
      paginate(
        await profiles.filter((profile) => {
          if (query?.profileType && profile.profileType !== query.profileType) return false;
          if (query?.userId && profile.userId !== query.userId) return false;
          if (query?.isVerified !== undefined && profile.isVerified !== query.isVerified) return false;
          if (query?.search && !profile.displayName.toLowerCase().includes(query.search.toLowerCase())) {
            return false;
          }
          return true;
        }),
        query
      ),
  },

  organizationProfiles: {
    save: (profile) => organizationProfiles.save(profile),
    findById: (id) => organizationProfiles.findById(id),
    findBySlug: async (slug) =>
      findEntityBySlug<OrganizationProfile>(PlatformModule.COMMUNITY, "organization_profile", slug),
    list: async (query) => paginate(await organizationProfiles.listAll(), query),
  },

  follows: {
    save: (relation) => follows.save(relation),
    findById: (id) => follows.findById(id),
    findByPair: async (followerId, followingId) =>
      follows.findOne((relation) => relation.followerId === followerId && relation.followingId === followingId),
    list: async (query) =>
      paginate(
        await follows.filter((relation) => {
          if (query?.followerId && relation.followerId !== query.followerId) return false;
          if (query?.followingId && relation.followingId !== query.followingId) return false;
          return true;
        }),
        query
      ),
    delete: (id) => follows.delete(id),
  },

  communities: {
    save: (community) => communities.save(community),
    findById: (id) => communities.findById(id),
    findBySlug: async (slug) =>
      findEntityBySlug<Community>(PlatformModule.COMMUNITY, "community", slug),
    list: async (query) =>
      paginate(
        await communities.filter((community) => {
          if (query?.communityType && community.communityType !== query.communityType) return false;
          if (query?.ownerId && community.ownerId !== query.ownerId) return false;
          if (query?.search && !community.name.toLowerCase().includes(query.search.toLowerCase())) {
            return false;
          }
          return true;
        }),
        query
      ),
  },

  members: {
    save: (member) => members.save(member),
    findById: (id) => members.findById(id),
    findByPair: async (communityId, userId) =>
      members.findOne((member) => member.communityId === communityId && member.userId === userId),
    list: async (query) =>
      paginate(
        await members.filter((member) => {
          if (member.communityId !== query.communityId) return false;
          if (query.userId && member.userId !== query.userId) return false;
          if (query.role && member.role !== query.role) return false;
          return true;
        }),
        query
      ),
    delete: (id) => members.delete(id),
  },

  posts: {
    save: (post) => posts.save(post),
    findById: (id) => posts.findById(id),
    list: async (query) =>
      paginate(
        await posts.filter((post) => {
          if (query?.authorId && post.authorId !== query.authorId) return false;
          if (query?.communityId && post.communityId !== query.communityId) return false;
          if (query?.status && post.status !== query.status) return false;
          return true;
        }),
        query
      ),
  },

  questions: {
    save: (question) => questions.save(question),
    findById: (id) => questions.findById(id),
    list: async (query) =>
      paginate(
        await questions.filter((question) => {
          if (query?.authorId && question.authorId !== query.authorId) return false;
          if (query?.communityId && question.communityId !== query.communityId) return false;
          return true;
        }),
        query
      ),
  },

  answers: {
    save: (answer) => answers.save(answer),
    findById: (id) => answers.findById(id),
    listByQuestion: async (questionId) => answers.filter((answer) => answer.questionId === questionId),
    list: async (query) =>
      paginate(
        await answers.filter((answer) => {
          if (query?.authorId && answer.authorId !== query.authorId) return false;
          return true;
        }),
        query
      ),
  },

  discussions: {
    save: (discussion) => discussions.save(discussion),
    findById: (id) => discussions.findById(id),
    list: async (query) =>
      paginate(
        await discussions.filter((discussion) => {
          if (query?.authorId && discussion.authorId !== query.authorId) return false;
          if (query?.communityId && discussion.communityId !== query.communityId) return false;
          return true;
        }),
        query
      ),
  },

  comments: {
    save: (comment) => comments.save(comment),
    findById: (id) => comments.findById(id),
    list: async (query) =>
      paginate(
        await comments.filter((comment) => {
          if (query?.targetId && comment.targetId !== query.targetId) return false;
          if (query?.targetType && comment.targetType !== query.targetType) return false;
          if (query?.authorId && comment.authorId !== query.authorId) return false;
          return true;
        }),
        query
      ),
  },

  replies: {
    save: (reply) => replies.save(reply),
    findById: (id) => replies.findById(id),
    list: async (query) => paginate(await replies.filter((reply) => reply.commentId === query.commentId), query),
  },

  reactions: {
    save: (reaction) => reactions.save(reaction),
    findById: (id) => reactions.findById(id),
    findByUserAndTarget: async (userId, targetType, targetId) =>
      reactions.findOne(
        (reaction) =>
          reaction.userId === userId &&
          reaction.targetType === targetType &&
          reaction.targetId === targetId
      ),
    list: async (query) =>
      paginate(
        await reactions.filter((reaction) => {
          if (query?.userId && reaction.userId !== query.userId) return false;
          if (query?.targetId && reaction.targetId !== query.targetId) return false;
          return true;
        }),
        query
      ),
    delete: (id) => reactions.delete(id),
  },

  bookmarks: {
    save: (bookmark) => bookmarks.save(bookmark),
    findByUserAndTarget: async (userId, targetType, targetId) =>
      bookmarks.findOne(
        (bookmark) =>
          bookmark.userId === userId &&
          bookmark.targetType === targetType &&
          bookmark.targetId === targetId
      ),
    list: async (query) => paginate(await bookmarks.filter((bookmark) => bookmark.userId === query.userId), query),
    delete: (id) => bookmarks.delete(id),
  },

  hashtags: {
    save: (hashtag) => hashtags.save(hashtag),
    findById: (id) => hashtags.findById(id),
    findByTag: async (tag) => hashtags.findOne((hashtag) => hashtag.tag === tag),
    list: async (query) => paginate(await hashtags.listAll(), query),
  },

  mentions: {
    save: (mention) => mentions.save(mention),
    findById: (id) => mentions.findById(id),
    list: async (query) =>
      paginate(
        await mentions.filter((mention) => {
          if (mention.mentionedUserId !== query.mentionedUserId) return false;
          if (query.isRead !== undefined && mention.isRead !== query.isRead) return false;
          return true;
        }),
        query
      ),
  },

  notifications: {
    save: (notification) => notifications.save(notification),
    findById: (id) => notifications.findById(id),
    list: async (query) =>
      paginate(
        await notifications.filter((notification) => {
          if (notification.userId !== query.userId) return false;
          if (query.isRead !== undefined && notification.isRead !== query.isRead) return false;
          if (query.notificationType && notification.notificationType !== query.notificationType) return false;
          return true;
        }),
        query
      ),
  },

  activityFeed: {
    save: (item) => activityFeed.save(item),
    findById: (id) => activityFeed.findById(id),
    list: async (query) =>
      paginate(
        await activityFeed.filter((item) => {
          if (query?.userId && item.userId !== query.userId) return false;
          return true;
        }),
        query
      ),
  },

  conversations: {
    save: (conversation) => conversations.save(conversation),
    findById: (id) => conversations.findById(id),
    list: async (query) =>
      paginate(
        await conversations.filter((conversation) =>
          conversation.participantIds.includes(query.participantId)
        ),
        query
      ),
  },

  messages: {
    save: (message) => messages.save(message),
    findById: (id) => messages.findById(id),
    list: async (query) =>
      paginate(await messages.filter((message) => message.conversationId === query.conversationId), query),
  },

  liveStudyRooms: {
    save: (room) => liveStudyRooms.save(room),
    findById: (id) => liveStudyRooms.findById(id),
    list: async (query) => paginate(await liveStudyRooms.listAll(), query),
  },

  achievements: {
    saveDefinition: (definition) => achievementDefs.save(definition),
    saveUserAchievement: (record) => userAchievements.save(record),
    findDefinitionById: (id) => achievementDefs.findById(id),
    listDefinitions: async (query) => paginate(await achievementDefs.listAll(), query),
    listUserAchievements: async (userId) => userAchievements.filter((achievement) => achievement.userId === userId),
  },

  badges: {
    saveDefinition: (definition) => badgeDefs.save(definition),
    saveUserBadge: (record) => userBadges.save(record),
    findDefinitionById: (id) => badgeDefs.findById(id),
    listDefinitions: async (query) => paginate(await badgeDefs.listAll(), query),
    listUserBadges: async (userId) => userBadges.filter((badge) => badge.userId === userId),
  },

  leaderboard: {
    save: async (entry) => {
      const entity: LeaderboardEntryEntity = {
        ...entry,
        id: entry.id ?? `${entry.period}:${entry.userId}`,
      };
      await leaderboard.save(entity);
      return entity;
    },
    list: async (query) =>
      paginate(await leaderboard.filter((entry) => entry.period === query.period), query),
  },

  learningShares: {
    save: (share) => learningShares.save(share),
    findById: (id) => learningShares.findById(id),
    list: async (query) =>
      paginate(
        await learningShares.filter((share) => {
          if (query?.authorId && share.authorId !== query.authorId) return false;
          if (query?.shareType && share.shareType !== query.shareType) return false;
          return true;
        }),
        query
      ),
  },

  studySessions: {
    save: (session) => studySessions.save(session),
    findById: (id) => studySessions.findById(id),
    list: async (query) =>
      paginate(
        await studySessions.filter((session) => {
          if (query?.hostId && session.hostId !== query.hostId) return false;
          if (query?.status && session.status !== query.status) return false;
          return true;
        }),
        query
      ),
  },

  peerReviews: {
    save: (review) => peerReviews.save(review),
    findById: (id) => peerReviews.findById(id),
    list: async (query) =>
      paginate(
        await peerReviews.filter((review) => {
          if (query?.reviewerId && review.reviewerId !== query.reviewerId) return false;
          if (query?.requesterId && review.requesterId !== query.requesterId) return false;
          if (query?.status && review.status !== query.status) return false;
          return true;
        }),
        query
      ),
  },

  votes: {
    save: (vote) => votes.save(vote),
    findByUserAndTarget: async (userId, targetId) =>
      votes.findOne((vote) => vote.userId === userId && vote.targetId === targetId),
    list: async (query) =>
      paginate(
        await votes.filter((vote) => {
          if (query?.userId && vote.userId !== query.userId) return false;
          if (query?.targetId && vote.targetId !== query.targetId) return false;
          return true;
        }),
        query
      ),
    delete: (id) => votes.delete(id),
  },

  verifiedContributors: {
    save: (contributor) => verifiedContributors.save(contributor),
    findById: (id) => verifiedContributors.findById(id),
    findByUserId: async (userId) =>
      verifiedContributors.findOne((contributor) => contributor.userId === userId),
    list: async (query) => paginate(await verifiedContributors.listAll(), query),
  },

  reports: {
    save: (report) => reports.save(report),
    findById: (id) => reports.findById(id),
    list: async (query) =>
      paginate(
        await reports.filter((report) => {
          if (query?.status && report.status !== query.status) return false;
          if (query?.reporterId && report.reporterId !== query.reporterId) return false;
          return true;
        }),
        query
      ),
  },

  moderation: {
    save: (item) => moderation.save(item),
    findById: (id) => moderation.findById(id),
    list: async (query) =>
      paginate(
        await moderation.filter((item) => {
          if (query?.status && item.status !== query.status) return false;
          if (query?.assignedModeratorId && item.assignedModeratorId !== query.assignedModeratorId) {
            return false;
          }
          return true;
        }),
        query
      ),
  },

  communityRules: {
    save: (rule) => communityRules.save(rule),
    findById: (id) => communityRules.findById(id),
    list: async (query) =>
      paginate(
        await communityRules.filter((rule) => {
          if (query?.communityId && rule.communityId !== query.communityId) return false;
          if (query?.isGlobal !== undefined && rule.isGlobal !== query.isGlobal) return false;
          if (query?.isActive !== undefined && rule.isActive !== query.isActive) return false;
          return true;
        }),
        query
      ),
  },

  reputation: {
    save: (record) => reputation.save(record),
    findByUserId: async (userId) => reputation.findOne((record) => record.userId === userId),
    list: async (query) => paginate(await reputation.listAll(), query),
  },

  verification: {
    save: (request) => verification.save(request),
    findById: (id) => verification.findById(id),
    list: async (query) =>
      paginate(
        await verification.filter((request) => {
          if (query?.userId && request.userId !== query.userId) return false;
          if (query?.status && request.status !== query.status) return false;
          return true;
        }),
        query
      ),
  },

  officialAccounts: {
    save: (account) => officialAccounts.save(account),
    findById: (id) => officialAccounts.findById(id),
    findByUserId: async (userId) => officialAccounts.findOne((account) => account.userId === userId),
    list: async (query) => paginate(await officialAccounts.listAll(), query),
  },

  moderatorRoles: {
    save: (role) => moderatorRoles.save(role),
    findById: (id) => moderatorRoles.findById(id),
    list: async (query) =>
      paginate(
        await moderatorRoles.filter((role) => {
          if (query?.userId && role.userId !== query.userId) return false;
          if (query?.communityId && role.communityId !== query.communityId) return false;
          return true;
        }),
        query
      ),
  },

  searchIndex: {
    save: (document) => searchIndex.save(document),
    findByEntityId: async (entityId) => searchIndex.findOne((document) => document.entityId === entityId),
    listAll: async () => searchIndex.listAll(),
    delete: async (entityId) => {
      const document = await searchIndex.findOne((item) => item.entityId === entityId);
      return document ? searchIndex.delete(document.id) : false;
    },
  },
};
