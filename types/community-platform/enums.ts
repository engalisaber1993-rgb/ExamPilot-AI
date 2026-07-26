/**
 * Enterprise Learning Community Platform — domain enumerations.
 */

/** Community profile types. */
export const ProfileType = {
  PUBLIC: "public",
  PROFESSIONAL: "professional",
  INSTRUCTOR: "instructor",
  ORGANIZATION: "organization",
  MENTOR: "mentor",
  STUDENT: "student",
} as const;

export type ProfileType = (typeof ProfileType)[keyof typeof ProfileType];

/** Community types. */
export const CommunityType = {
  GENERAL: "general",
  STUDY_GROUP: "study_group",
  CERTIFICATION: "certification",
  TOPIC: "topic",
  ORGANIZATION: "organization",
  OFFICIAL: "official",
} as const;

export type CommunityType = (typeof CommunityType)[keyof typeof CommunityType];

/** Community visibility. */
export const CommunityVisibility = {
  PUBLIC: "public",
  PRIVATE: "private",
  INVITE_ONLY: "invite_only",
  ORGANIZATION: "organization",
} as const;

export type CommunityVisibility =
  (typeof CommunityVisibility)[keyof typeof CommunityVisibility];

/** Community membership role. */
export const CommunityMemberRole = {
  OWNER: "owner",
  ADMIN: "admin",
  MODERATOR: "moderator",
  CONTRIBUTOR: "contributor",
  MEMBER: "member",
  OBSERVER: "observer",
} as const;

export type CommunityMemberRole =
  (typeof CommunityMemberRole)[keyof typeof CommunityMemberRole];

/** Content types in the community. */
export const CommunityContentType = {
  POST: "post",
  QUESTION: "question",
  ANSWER: "answer",
  DISCUSSION: "discussion",
  COMMENT: "comment",
  REPLY: "reply",
  LEARNING_SHARE: "learning_share",
} as const;

export type CommunityContentType =
  (typeof CommunityContentType)[keyof typeof CommunityContentType];

/** Content lifecycle status. */
export const ContentStatus = {
  DRAFT: "draft",
  PUBLISHED: "published",
  HIDDEN: "hidden",
  ARCHIVED: "archived",
  REMOVED: "removed",
  PENDING_REVIEW: "pending_review",
} as const;

export type ContentStatus = (typeof ContentStatus)[keyof typeof ContentStatus];

/** Reaction types. */
export const ReactionType = {
  LIKE: "like",
  HELPFUL: "helpful",
  INSIGHTFUL: "insightful",
  CELEBRATE: "celebrate",
  SUPPORT: "support",
  BOOKMARK: "bookmark",
} as const;

export type ReactionType = (typeof ReactionType)[keyof typeof ReactionType];

/** Learning share resource types. */
export const LearningShareType = {
  FLASHCARDS: "flashcards",
  MOCK_EXAM: "mock_exam",
  NOTES: "notes",
  RESOURCE: "resource",
  LEARNING_PLAN: "learning_plan",
  KNOWLEDGE_MAP: "knowledge_map",
  AI_TUTOR_SESSION: "ai_tutor_session",
  PROGRESS: "progress",
} as const;

export type LearningShareType =
  (typeof LearningShareType)[keyof typeof LearningShareType];

/** Notification types. */
export const NotificationType = {
  FOLLOW: "follow",
  MENTION: "mention",
  REPLY: "reply",
  COMMENT: "comment",
  REACTION: "reaction",
  ANSWER: "answer",
  VOTE: "vote",
  ACHIEVEMENT: "achievement",
  BADGE: "badge",
  MODERATION: "moderation",
  COMMUNITY_INVITE: "community_invite",
  STUDY_TOGETHER: "study_together",
  PEER_REVIEW: "peer_review",
  SYSTEM: "system",
} as const;

export type NotificationType =
  (typeof NotificationType)[keyof typeof NotificationType];

/** Activity feed item types. */
export const ActivityType = {
  POST_CREATED: "post_created",
  QUESTION_ASKED: "question_asked",
  ANSWER_POSTED: "answer_posted",
  DISCUSSION_STARTED: "discussion_started",
  LEARNING_SHARED: "learning_shared",
  ACHIEVEMENT_EARNED: "achievement_earned",
  BADGE_EARNED: "badge_earned",
  COMMUNITY_JOINED: "community_joined",
  STUDY_SESSION: "study_session",
  PEER_REVIEW: "peer_review",
  FOLLOW: "follow",
} as const;

export type ActivityType = (typeof ActivityType)[keyof typeof ActivityType];

/** Achievement categories. */
export const AchievementCategory = {
  CONTRIBUTION: "contribution",
  LEARNING: "learning",
  COMMUNITY: "community",
  MENTORSHIP: "mentorship",
  EXPERTISE: "expertise",
  STREAK: "streak",
} as const;

export type AchievementCategory =
  (typeof AchievementCategory)[keyof typeof AchievementCategory];

/** Badge tiers. */
export const BadgeTier = {
  BRONZE: "bronze",
  SILVER: "silver",
  GOLD: "gold",
  PLATINUM: "platinum",
  EXPERT: "expert",
} as const;

export type BadgeTier = (typeof BadgeTier)[keyof typeof BadgeTier];

/** Leaderboard period. */
export const LeaderboardPeriod = {
  ALL_TIME: "all_time",
  WEEKLY: "weekly",
  MONTHLY: "monthly",
} as const;

export type LeaderboardPeriod =
  (typeof LeaderboardPeriod)[keyof typeof LeaderboardPeriod];

/** Expert level tiers. */
export const ExpertLevel = {
  NOVICE: "novice",
  LEARNER: "learner",
  PRACTITIONER: "practitioner",
  SPECIALIST: "specialist",
  EXPERT: "expert",
  AUTHORITY: "authority",
} as const;

export type ExpertLevel = (typeof ExpertLevel)[keyof typeof ExpertLevel];

/** Vote direction. */
export const VoteDirection = {
  UP: "up",
  DOWN: "down",
} as const;

export type VoteDirection = (typeof VoteDirection)[keyof typeof VoteDirection];

/** Moderation status. */
export const ModerationStatus = {
  PENDING: "pending",
  IN_REVIEW: "in_review",
  APPROVED: "approved",
  REJECTED: "rejected",
  ESCALATED: "escalated",
  AUTO_FLAGGED: "auto_flagged",
} as const;

export type ModerationStatus =
  (typeof ModerationStatus)[keyof typeof ModerationStatus];

/** Report reason categories. */
export const ReportReason = {
  SPAM: "spam",
  HARASSMENT: "harassment",
  MISINFORMATION: "misinformation",
  OFF_TOPIC: "off_topic",
  PLAGIARISM: "plagiarism",
  INAPPROPRIATE: "inappropriate",
  OTHER: "other",
} as const;

export type ReportReason = (typeof ReportReason)[keyof typeof ReportReason];

/** Verification status. */
export const VerificationStatus = {
  PENDING: "pending",
  VERIFIED: "verified",
  REJECTED: "rejected",
  SUSPENDED: "suspended",
} as const;

export type VerificationStatus =
  (typeof VerificationStatus)[keyof typeof VerificationStatus];

/** Moderator role scope. */
export const ModeratorScope = {
  GLOBAL: "global",
  COMMUNITY: "community",
  CERTIFICATION: "certification",
  ORGANIZATION: "organization",
} as const;

export type ModeratorScope = (typeof ModeratorScope)[keyof typeof ModeratorScope];

/** Peer review status. */
export const PeerReviewStatus = {
  PENDING: "pending",
  IN_PROGRESS: "in_progress",
  COMPLETED: "completed",
  DECLINED: "declined",
} as const;

export type PeerReviewStatus =
  (typeof PeerReviewStatus)[keyof typeof PeerReviewStatus];

/** Study session status. */
export const StudySessionStatus = {
  SCHEDULED: "scheduled",
  ACTIVE: "active",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
} as const;

export type StudySessionStatus =
  (typeof StudySessionStatus)[keyof typeof StudySessionStatus];

/** Live study room status — architecture only. */
export const LiveStudyRoomStatus = {
  SCHEDULED: "scheduled",
  OPEN: "open",
  FULL: "full",
  CLOSED: "closed",
} as const;

export type LiveStudyRoomStatus =
  (typeof LiveStudyRoomStatus)[keyof typeof LiveStudyRoomStatus];

/** Direct message status — architecture only. */
export const MessageStatus = {
  SENT: "sent",
  DELIVERED: "delivered",
  READ: "read",
  DELETED: "deleted",
} as const;

export type MessageStatus = (typeof MessageStatus)[keyof typeof MessageStatus];

/** Conversation type — architecture only. */
export const ConversationType = {
  DIRECT: "direct",
  GROUP: "group",
  STUDY: "study",
} as const;

export type ConversationType =
  (typeof ConversationType)[keyof typeof ConversationType];

/** Spam detection severity. */
export const SpamSeverity = {
  NONE: "none",
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
  CRITICAL: "critical",
} as const;

export type SpamSeverity = (typeof SpamSeverity)[keyof typeof SpamSeverity];

/** AI enrichment types — contracts only, no implementation. */
export const AiEnrichmentType = {
  AUTO_TAG: "auto_tag",
  AUTO_CATEGORIZE: "auto_categorize",
  TRENDING_DETECTION: "trending_detection",
  KNOWLEDGE_GRAPH: "knowledge_graph",
  RECOMMEND_COMMUNITY: "recommend_community",
  RECOMMEND_MENTOR: "recommend_mentor",
  RECOMMEND_DISCUSSION: "recommend_discussion",
  RECOMMEND_RESOURCE: "recommend_resource",
} as const;

export type AiEnrichmentType =
  (typeof AiEnrichmentType)[keyof typeof AiEnrichmentType];

/** Feed sort modes. */
export const FeedSortMode = {
  RECENT: "recent",
  TRENDING: "trending",
  TOP: "top",
  RECOMMENDED: "recommended",
  FOLLOWING: "following",
} as const;

export type FeedSortMode = (typeof FeedSortMode)[keyof typeof FeedSortMode];

/** Community lifecycle events. */
export const CommunityEventType = {
  PROFILE_CREATED: "profile.created",
  PROFILE_UPDATED: "profile.updated",
  FOLLOW_CREATED: "follow.created",
  COMMUNITY_CREATED: "community.created",
  MEMBER_JOINED: "member.joined",
  CONTENT_PUBLISHED: "content.published",
  CONTENT_REACTED: "content.reacted",
  ANSWER_ACCEPTED: "answer.accepted",
  VOTE_CAST: "vote.cast",
  ACHIEVEMENT_EARNED: "achievement.earned",
  BADGE_AWARDED: "badge.awarded",
  NOTIFICATION_SENT: "notification.sent",
  REPORT_SUBMITTED: "report.submitted",
  MODERATION_QUEUED: "moderation.queued",
  MODERATION_RESOLVED: "moderation.resolved",
  LEARNING_SHARED: "learning.shared",
  STUDY_SESSION_STARTED: "study_session.started",
  PEER_REVIEW_COMPLETED: "peer_review.completed",
} as const;

export type CommunityEventType =
  (typeof CommunityEventType)[keyof typeof CommunityEventType];
