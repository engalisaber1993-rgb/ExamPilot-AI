/**
 * Enterprise Learning Community Platform — query types.
 */

import type { BaseListQuery } from "./common";
import type {
  CommunityContentType,
  CommunityMemberRole,
  CommunityType,
  CommunityVisibility,
  ContentStatus,
  FeedSortMode,
  LeaderboardPeriod,
  LearningShareType,
  ModerationStatus,
  NotificationType,
  ProfileType,
  ReactionType,
  ReportReason,
  VerificationStatus,
} from "./enums";

export type ProfileQuery = BaseListQuery & {
  userId?: string;
  profileType?: ProfileType;
  certificationId?: string;
  topicId?: string;
  isVerified?: boolean;
  isOfficial?: boolean;
  search?: string;
};

export type FollowQuery = BaseListQuery & {
  followerId?: string;
  followingId?: string;
};

export type CommunityQuery = BaseListQuery & {
  ownerId?: string;
  organizationId?: string;
  communityType?: CommunityType;
  visibility?: CommunityVisibility;
  certificationId?: string;
  topicId?: string;
  isOfficial?: boolean;
  isVerified?: boolean;
  search?: string;
};

export type MemberQuery = BaseListQuery & {
  communityId: string;
  userId?: string;
  role?: CommunityMemberRole;
};

export type ContentQuery = BaseListQuery & {
  authorId?: string;
  communityId?: string;
  contentType?: CommunityContentType;
  status?: ContentStatus;
  certificationId?: string;
  topicId?: string;
  hashtag?: string;
  isPinned?: boolean;
  search?: string;
};

export type CommentQuery = BaseListQuery & {
  targetType?: CommunityContentType;
  targetId?: string;
  authorId?: string;
};

export type ReplyQuery = BaseListQuery & {
  commentId: string;
  authorId?: string;
};

export type ReactionQuery = BaseListQuery & {
  userId?: string;
  targetType?: string;
  targetId?: string;
  reactionType?: ReactionType;
};

export type BookmarkQuery = BaseListQuery & {
  userId: string;
  targetType?: CommunityContentType | "comment";
};

export type HashtagQuery = BaseListQuery & {
  search?: string;
  trending?: boolean;
};

export type MentionQuery = BaseListQuery & {
  mentionedUserId: string;
  isRead?: boolean;
};

export type NotificationQuery = BaseListQuery & {
  userId: string;
  notificationType?: NotificationType;
  isRead?: boolean;
};

export type ActivityFeedQuery = BaseListQuery & {
  userId?: string;
  communityId?: string;
  activityTypes?: import("./enums").ActivityType[];
  cursor?: string;
};

export type FeedQuery = BaseListQuery & {
  userId?: string;
  communityId?: string;
  certificationId?: string;
  topicId?: string;
  sortMode?: FeedSortMode;
  followingOnly?: boolean;
  cursor?: string;
};

export type ConversationQuery = BaseListQuery & {
  participantId: string;
};

export type MessageQuery = BaseListQuery & {
  conversationId: string;
};

export type AchievementQuery = BaseListQuery & {
  userId?: string;
  category?: import("./enums").AchievementCategory;
};

export type BadgeQuery = BaseListQuery & {
  userId?: string;
  tier?: import("./enums").BadgeTier;
};

export type LeaderboardQuery = BaseListQuery & {
  period: LeaderboardPeriod;
  communityId?: string;
  certificationId?: string;
};

export type LearningShareQuery = BaseListQuery & {
  authorId?: string;
  communityId?: string;
  shareType?: LearningShareType;
  certificationId?: string;
  topicId?: string;
  status?: ContentStatus;
};

export type StudySessionQuery = BaseListQuery & {
  hostId?: string;
  communityId?: string;
  status?: import("./enums").StudySessionStatus;
};

export type PeerReviewQuery = BaseListQuery & {
  requesterId?: string;
  reviewerId?: string;
  status?: import("./enums").PeerReviewStatus;
};

export type VoteQuery = BaseListQuery & {
  userId?: string;
  targetId?: string;
};

export type VerifiedContributorQuery = BaseListQuery & {
  certificationId?: string;
  topicId?: string;
  verificationStatus?: VerificationStatus;
};

export type ReportQuery = BaseListQuery & {
  reporterId?: string;
  status?: ModerationStatus;
  reason?: ReportReason;
};

export type ModerationQuery = BaseListQuery & {
  status?: ModerationStatus;
  entityType?: string;
  assignedModeratorId?: string;
};

export type CommunityRuleQuery = BaseListQuery & {
  communityId?: string;
  isGlobal?: boolean;
  isActive?: boolean;
};

export type ReputationQuery = BaseListQuery & {
  userId?: string;
  minScore?: number;
};

export type VerificationQuery = BaseListQuery & {
  userId?: string;
  status?: VerificationStatus;
  entityType?: string;
};

export type OfficialAccountQuery = BaseListQuery & {
  organizationId?: string;
  certificationId?: string;
  isActive?: boolean;
};

export type ModeratorRoleQuery = BaseListQuery & {
  userId?: string;
  communityId?: string;
  scope?: import("./enums").ModeratorScope;
};

export type SearchQuery = BaseListQuery & {
  query: string;
  entityTypes?: (CommunityContentType | "community" | "profile")[];
  certificationId?: string;
  topicId?: string;
  communityId?: string;
};

export type RecommendationQuery = BaseListQuery & {
  userId: string;
  certificationIds?: string[];
  topicIds?: string[];
  entityType?: "community" | "mentor" | "discussion" | "resource";
  limit?: number;
};

export type TrendingQuery = BaseListQuery & {
  period?: LeaderboardPeriod;
  communityId?: string;
  certificationId?: string;
};

export type ModerationEntityType =
  | CommunityContentType
  | "comment"
  | "reply"
  | "profile"
  | "report";

export type VerificationEntityType =
  | "profile"
  | "contributor"
  | "mentor"
  | "instructor"
  | "organization";
