/**
 * Enterprise Learning Community Platform — entity factory.
 */

import type {
  AchievementDefinition,
  Answer,
  BadgeDefinition,
  Comment,
  Community,
  CommunityBookmark,
  CommunityFactoryInput,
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
  LearningShare,
  LiveStudyRoom,
  Mention,
  ModerationQueueItem,
  ModeratorRole,
  OfficialAccount,
  OrganizationProfile,
  PeerReview,
  Post,
  PostFactoryInput,
  ProfileFactoryInput,
  Question,
  Reaction,
  Reply,
  ReputationRecord,
  StudySession,
  UserAchievement,
  UserBadge,
  VerifiedContributor,
  VerificationRequest,
} from "@/types/community-platform";
import {
  CommunityContentType,
  CommunityMemberRole,
  ContentStatus,
  ExpertLevel,
  MessageStatus,
  ModerationStatus,
  PeerReviewStatus,
  ProfileType,
  StudySessionStatus,
  VerificationStatus,
} from "@/types/community-platform";

import {
  emptyVoteTally,
  emptyXpSnapshot,
  generateEntityId,
  generateEventId,
  nowIso,
} from "../utils/community.utils";

export function createCommunityProfile(
  input: ProfileFactoryInput & Partial<Omit<CommunityProfile, "id" | "createdAt" | "updatedAt">>
): CommunityProfile {
  const now = nowIso();
  return {
    userId: input.userId,
    profileType: input.profileType,
    displayName: input.displayName,
    slug: input.slug,
    certificationIds: input.certificationIds ?? [],
    topicIds: input.topicIds ?? [],
    expertiseTags: input.expertiseTags ?? [],
    followerCount: 0,
    followingCount: 0,
    postCount: 0,
    reputationScore: 0,
    trustScore: 0,
    expertLevel: ExpertLevel.NOVICE,
    xpSnapshot: emptyXpSnapshot(),
    isVerified: false,
    isOfficial: false,
    isActive: true,
    headline: input.headline,
    bio: input.bio,
    avatarUrl: input.avatarUrl,
    bannerUrl: input.bannerUrl,
    metadata: input.metadata,
    id: generateEntityId(),
    createdAt: now,
    updatedAt: now,
  };
}

export function createOrganizationProfile(
  input: Omit<OrganizationProfile, "id" | "createdAt" | "updatedAt" | "memberCount" | "communityIds">
): OrganizationProfile {
  const now = nowIso();
  return {
    ...input,
    profileType: ProfileType.ORGANIZATION,
    memberCount: 0,
    communityIds: [],
    id: generateEntityId(),
    createdAt: now,
    updatedAt: now,
  };
}

export function createFollowRelation(followerId: string, followingId: string): FollowRelation {
  const now = nowIso();
  return { id: generateEntityId(), followerId, followingId, createdAt: now, updatedAt: now };
}

export function createCommunityEntity(
  input: CommunityFactoryInput & Partial<Omit<Community, "id" | "createdAt" | "updatedAt" | "memberCount" | "postCount">>
): Community {
  const now = nowIso();
  return {
    name: input.name,
    slug: input.slug,
    communityType: input.communityType,
    visibility: input.visibility,
    ownerId: input.ownerId,
    memberCount: 0,
    postCount: 0,
    rules: input.rules ?? [],
    isOfficial: input.isOfficial ?? false,
    isVerified: input.isVerified ?? false,
    description: input.description,
    organizationId: input.organizationId,
    certificationRef: input.certificationRef,
    topicRef: input.topicRef,
    coverImageUrl: input.coverImageUrl,
    metadata: input.metadata,
    id: generateEntityId(),
    createdAt: now,
    updatedAt: now,
  };
}

export function createCommunityMember(
  communityId: string,
  userId: string,
  role: CommunityMemberRole = CommunityMemberRole.MEMBER
): CommunityMember {
  const now = nowIso();
  return {
    id: generateEntityId(),
    communityId,
    userId,
    role,
    joinedAt: now,
    createdAt: now,
    updatedAt: now,
  };
}

export function createPost(
  input: PostFactoryInput & Partial<Omit<Post, "id" | "createdAt" | "updatedAt">>
): Post {
  const now = nowIso();
  return {
    authorId: input.authorId,
    communityId: input.communityId,
    contentType: CommunityContentType.POST,
    title: input.title,
    body: input.body,
    status: input.status ?? ContentStatus.PUBLISHED,
    certificationIds: input.certificationIds ?? [],
    topicIds: input.topicIds ?? [],
    hashtagRefs: input.hashtagRefs ?? [],
    mentionRefs: input.mentionRefs ?? [],
    reactionCount: 0,
    commentCount: 0,
    viewCount: 0,
    isPinned: false,
    isVerified: false,
    metadata: input.metadata,
    id: generateEntityId(),
    createdAt: now,
    updatedAt: now,
  };
}

export function createQuestion(
  input: Omit<Question, "id" | "createdAt" | "updatedAt" | "contentType" | "reactionCount" | "commentCount" | "viewCount" | "answerCount" | "isResolved" | "isPinned" | "isVerified">
): Question {
  const now = nowIso();
  return {
    ...input,
    contentType: CommunityContentType.QUESTION,
    reactionCount: 0,
    commentCount: 0,
    viewCount: 0,
    answerCount: 0,
    isResolved: false,
    isPinned: false,
    isVerified: false,
    voteTally: input.voteTally ?? emptyVoteTally(),
    id: generateEntityId(),
    createdAt: now,
    updatedAt: now,
  };
}

export function createAnswer(
  input: Omit<Answer, "id" | "createdAt" | "updatedAt" | "contentType" | "reactionCount" | "commentCount" | "viewCount" | "isAccepted" | "isVerified" | "isPinned">
): Answer {
  const now = nowIso();
  return {
    ...input,
    contentType: CommunityContentType.ANSWER,
    reactionCount: 0,
    commentCount: 0,
    viewCount: 0,
    isAccepted: false,
    isVerified: false,
    isPinned: false,
    voteTally: input.voteTally ?? emptyVoteTally(),
    id: generateEntityId(),
    createdAt: now,
    updatedAt: now,
  };
}

export function createDiscussion(
  input: Omit<Discussion, "id" | "createdAt" | "updatedAt" | "contentType" | "reactionCount" | "commentCount" | "viewCount" | "replyCount" | "lastActivityAt" | "isPinned" | "isVerified">
): Discussion {
  const now = nowIso();
  return {
    ...input,
    contentType: CommunityContentType.DISCUSSION,
    reactionCount: 0,
    commentCount: 0,
    viewCount: 0,
    replyCount: 0,
    lastActivityAt: now,
    isPinned: false,
    isVerified: false,
    id: generateEntityId(),
    createdAt: now,
    updatedAt: now,
  };
}

export function createComment(
  input: Omit<Comment, "id" | "createdAt" | "updatedAt" | "reactionCount" | "replyCount">
): Comment {
  const now = nowIso();
  return { ...input, reactionCount: 0, replyCount: 0, id: generateEntityId(), createdAt: now, updatedAt: now };
}

export function createReply(
  input: Omit<Reply, "id" | "createdAt" | "updatedAt" | "reactionCount">
): Reply {
  const now = nowIso();
  return { ...input, reactionCount: 0, id: generateEntityId(), createdAt: now, updatedAt: now };
}

export function createReaction(
  userId: string,
  targetType: Reaction["targetType"],
  targetId: string,
  reactionType: Reaction["reactionType"]
): Reaction {
  const now = nowIso();
  return { id: generateEntityId(), userId, targetType, targetId, reactionType, createdAt: now, updatedAt: now };
}

export function createCommunityBookmark(
  userId: string,
  targetType: CommunityBookmark["targetType"],
  targetId: string,
  notes?: string
): CommunityBookmark {
  const now = nowIso();
  return { id: generateEntityId(), userId, targetType, targetId, notes, createdAt: now, updatedAt: now };
}

export function createHashtag(tag: string, slug: string): Hashtag {
  const now = nowIso();
  return { id: generateEntityId(), tag, slug, usageCount: 0, trendingScore: 0, createdAt: now, updatedAt: now };
}

export function createMention(
  input: Omit<Mention, "id" | "createdAt" | "updatedAt" | "isRead">
): Mention {
  const now = nowIso();
  return { ...input, isRead: false, id: generateEntityId(), createdAt: now, updatedAt: now };
}

export function createNotification(
  input: Omit<CommunityNotification, "id" | "createdAt" | "updatedAt" | "isRead" | "readAt">
): CommunityNotification {
  const now = nowIso();
  return { ...input, isRead: false, readAt: null, id: generateEntityId(), createdAt: now, updatedAt: now };
}

export function createConversation(
  input: Omit<Conversation, "id" | "createdAt" | "updatedAt" | "lastMessageAt">
): Conversation {
  const now = nowIso();
  return { ...input, lastMessageAt: null, id: generateEntityId(), createdAt: now, updatedAt: now };
}

export function createDirectMessage(
  input: Omit<DirectMessage, "id" | "createdAt" | "updatedAt" | "status">
): DirectMessage {
  const now = nowIso();
  return { ...input, status: MessageStatus.SENT, id: generateEntityId(), createdAt: now, updatedAt: now };
}

export function createLiveStudyRoom(
  input: Omit<LiveStudyRoom, "id" | "createdAt" | "updatedAt" | "participantIds" | "startedAt" | "endedAt">
): LiveStudyRoom {
  const now = nowIso();
  return {
    ...input,
    participantIds: [input.hostId],
    startedAt: null,
    endedAt: null,
    id: generateEntityId(),
    createdAt: now,
    updatedAt: now,
  };
}

export function createAchievementDefinition(
  input: Omit<AchievementDefinition, "id" | "createdAt" | "updatedAt">
): AchievementDefinition {
  const now = nowIso();
  return { ...input, id: generateEntityId(), createdAt: now, updatedAt: now };
}

export function createUserAchievement(userId: string, achievementId: string): UserAchievement {
  const now = nowIso();
  return { id: generateEntityId(), userId, achievementId, earnedAt: now, createdAt: now, updatedAt: now };
}

export function createBadgeDefinition(
  input: Omit<BadgeDefinition, "id" | "createdAt" | "updatedAt">
): BadgeDefinition {
  const now = nowIso();
  return { ...input, id: generateEntityId(), createdAt: now, updatedAt: now };
}

export function createUserBadge(userId: string, badgeId: string): UserBadge {
  const now = nowIso();
  return { id: generateEntityId(), userId, badgeId, awardedAt: now, createdAt: now, updatedAt: now };
}

export function createLearningShare(
  input: Omit<LearningShare, "id" | "createdAt" | "updatedAt" | "viewCount" | "saveCount">
): LearningShare {
  const now = nowIso();
  return { ...input, viewCount: 0, saveCount: 0, id: generateEntityId(), createdAt: now, updatedAt: now };
}

export function createStudySession(
  input: Omit<StudySession, "id" | "createdAt" | "updatedAt" | "participantIds" | "startedAt" | "endedAt" | "sharedResourceIds">
): StudySession {
  const now = nowIso();
  return {
    ...input,
    participantIds: [input.hostId],
    sharedResourceIds: [],
    status: input.status ?? StudySessionStatus.SCHEDULED,
    startedAt: null,
    endedAt: null,
    id: generateEntityId(),
    createdAt: now,
    updatedAt: now,
  };
}

export function createPeerReview(
  input: Omit<PeerReview, "id" | "createdAt" | "updatedAt" | "status" | "completedAt">
): PeerReview {
  const now = nowIso();
  return { ...input, status: PeerReviewStatus.PENDING, completedAt: null, id: generateEntityId(), createdAt: now, updatedAt: now };
}

export function createContentVote(
  userId: string,
  targetType: ContentVote["targetType"],
  targetId: string,
  direction: ContentVote["direction"]
): ContentVote {
  const now = nowIso();
  return { id: generateEntityId(), userId, targetType, targetId, direction, createdAt: now, updatedAt: now };
}

export function createVerifiedContributor(
  input: Omit<VerifiedContributor, "id" | "createdAt" | "updatedAt" | "verificationStatus" | "contributionCount">
): VerifiedContributor {
  const now = nowIso();
  return {
    ...input,
    verificationStatus: VerificationStatus.PENDING,
    contributionCount: 0,
    id: generateEntityId(),
    createdAt: now,
    updatedAt: now,
  };
}

export function createContentReport(
  input: Omit<ContentReport, "id" | "createdAt" | "updatedAt" | "status">
): ContentReport {
  const now = nowIso();
  return { ...input, status: ModerationStatus.PENDING, id: generateEntityId(), createdAt: now, updatedAt: now };
}

export function createModerationItem(
  input: Omit<ModerationQueueItem, "id" | "createdAt" | "updatedAt" | "status" | "priority">
): ModerationQueueItem {
  const now = nowIso();
  return { ...input, status: ModerationStatus.PENDING, priority: 1, id: generateEntityId(), createdAt: now, updatedAt: now };
}

export function createCommunityRule(
  input: Omit<CommunityRule, "id" | "createdAt" | "updatedAt">
): CommunityRule {
  const now = nowIso();
  return { ...input, id: generateEntityId(), createdAt: now, updatedAt: now };
}

export function createReputationRecord(userId: string): ReputationRecord {
  const now = nowIso();
  return {
    id: generateEntityId(),
    userId,
    score: 0,
    trustScore: 0,
    expertLevel: ExpertLevel.NOVICE,
    breakdown: {},
    lastCalculatedAt: now,
    createdAt: now,
    updatedAt: now,
  };
}

export function createVerificationRequest(
  input: Omit<VerificationRequest, "id" | "createdAt" | "updatedAt" | "status">
): VerificationRequest {
  const now = nowIso();
  return { ...input, status: VerificationStatus.PENDING, id: generateEntityId(), createdAt: now, updatedAt: now };
}

export function createOfficialAccount(
  input: Omit<OfficialAccount, "id" | "createdAt" | "updatedAt">
): OfficialAccount {
  const now = nowIso();
  return { ...input, id: generateEntityId(), createdAt: now, updatedAt: now };
}

export function createModeratorRole(
  input: Omit<ModeratorRole, "id" | "createdAt" | "updatedAt">
): ModeratorRole {
  const now = nowIso();
  return { ...input, id: generateEntityId(), createdAt: now, updatedAt: now };
}

export { generateEventId };
