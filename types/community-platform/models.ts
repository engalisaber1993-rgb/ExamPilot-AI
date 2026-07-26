/**
 * Enterprise Learning Community Platform — domain entity models.
 */

import type {
  AuditTimestamps,
  CertificationRef,
  EnterpriseMetadata,
  EntityId,
  HashtagRef,
  IsoTimestamp,
  LearningResourceRef,
  MentionRef,
  OrganizationRef,
  TopicRef,
  UserRef,
  VoteTally,
  XPSnapshot,
} from "./common";
import {
  CommunityContentType,
  ProfileType,
} from "./enums";
import type {
  AchievementCategory,
  ActivityType,
  BadgeTier,
  CommunityMemberRole,
  CommunityType,
  CommunityVisibility,
  ContentStatus,
  ConversationType,
  ExpertLevel,
  LeaderboardPeriod,
  LearningShareType,
  LiveStudyRoomStatus,
  MessageStatus,
  ModerationStatus,
  ModeratorScope,
  NotificationType,
  PeerReviewStatus,
  ReactionType,
  ReportReason,
  SpamSeverity,
  StudySessionStatus,
  VerificationStatus,
  VoteDirection,
} from "./enums";

/** Base community profile. */
export type CommunityProfile = {
  id: EntityId;
  userId: EntityId;
  profileType: ProfileType;
  displayName: string;
  slug: string;
  headline?: string;
  bio?: string;
  avatarUrl?: string;
  bannerUrl?: string;
  certificationIds: EntityId[];
  topicIds: EntityId[];
  expertiseTags: string[];
  followerCount: number;
  followingCount: number;
  postCount: number;
  reputationScore: number;
  trustScore: number;
  expertLevel: ExpertLevel;
  xpSnapshot: XPSnapshot;
  isVerified: boolean;
  isOfficial: boolean;
  isActive: boolean;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Public profile — discoverable learner identity. */
export type PublicProfile = CommunityProfile & {
  profileType: typeof ProfileType.PUBLIC;
  showProgress: boolean;
  showAchievements: boolean;
};

/** Professional profile — career-focused identity. */
export type ProfessionalProfile = CommunityProfile & {
  profileType: typeof ProfileType.PROFESSIONAL;
  jobTitle?: string;
  organization?: string;
  credentials: string[];
  linkedInUrl?: string;
};

/** Instructor profile — teaching identity. */
export type InstructorProfile = CommunityProfile & {
  profileType: typeof ProfileType.INSTRUCTOR;
  teachingCertifications: EntityId[];
  coursesOffered: number;
  studentCount: number;
  averageRating: number;
  isVerifiedInstructor: boolean;
};

/** Organization profile — institutional presence. */
export type OrganizationProfile = {
  id: EntityId;
  organizationRef: OrganizationRef;
  profileType: typeof ProfileType.ORGANIZATION;
  name: string;
  slug: string;
  description?: string;
  logoUrl?: string;
  bannerUrl?: string;
  memberCount: number;
  communityIds: EntityId[];
  isVerified: boolean;
  isOfficial: boolean;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Mentor profile. */
export type MentorProfile = CommunityProfile & {
  profileType: typeof ProfileType.MENTOR;
  menteeCount: number;
  mentorshipAreas: string[];
  availabilityStatus: "available" | "limited" | "unavailable";
  isVerifiedMentor: boolean;
};

/** Student profile. */
export type StudentProfile = CommunityProfile & {
  profileType: typeof ProfileType.STUDENT;
  currentCertificationIds: EntityId[];
  studyStreakDays: number;
  goalsCompleted: number;
};

/** Follow relationship. */
export type FollowRelation = {
  id: EntityId;
  followerId: EntityId;
  followingId: EntityId;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Community — learning group or space. */
export type Community = {
  id: EntityId;
  name: string;
  slug: string;
  description?: string;
  communityType: CommunityType;
  visibility: CommunityVisibility;
  ownerId: EntityId;
  organizationId?: EntityId;
  certificationRef?: CertificationRef;
  topicRef?: TopicRef;
  memberCount: number;
  postCount: number;
  coverImageUrl?: string;
  rules: string[];
  isOfficial: boolean;
  isVerified: boolean;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Study group. */
export type StudyGroup = Community & {
  communityType: typeof CommunityType.STUDY_GROUP;
  maxMembers?: number;
  studySchedule?: string;
  certificationId?: EntityId;
  activeSessionId?: EntityId;
};

/** Certification community. */
export type CertificationCommunity = Community & {
  communityType: typeof CommunityType.CERTIFICATION;
  certificationRef: CertificationRef;
};

/** Topic community. */
export type TopicCommunity = Community & {
  communityType: typeof CommunityType.TOPIC;
  topicRef: TopicRef;
};

/** Community membership. */
export type CommunityMember = {
  id: EntityId;
  communityId: EntityId;
  userId: EntityId;
  role: CommunityMemberRole;
  joinedAt: IsoTimestamp;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Base content entity. */
export type CommunityContent = {
  id: EntityId;
  authorId: EntityId;
  communityId?: EntityId;
  contentType: CommunityContentType;
  title?: string;
  body: string;
  status: ContentStatus;
  certificationIds: EntityId[];
  topicIds: EntityId[];
  hashtagRefs: HashtagRef[];
  mentionRefs: MentionRef[];
  reactionCount: number;
  commentCount: number;
  viewCount: number;
  voteTally?: VoteTally;
  isPinned: boolean;
  isVerified: boolean;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

export type Post = CommunityContent & { contentType: typeof CommunityContentType.POST };

export type Question = CommunityContent & {
  contentType: typeof CommunityContentType.QUESTION;
  acceptedAnswerId?: EntityId;
  answerCount: number;
  isResolved: boolean;
};

export type Answer = CommunityContent & {
  contentType: typeof CommunityContentType.ANSWER;
  questionId: EntityId;
  isAccepted: boolean;
  isVerified: boolean;
};

export type Discussion = CommunityContent & {
  contentType: typeof CommunityContentType.DISCUSSION;
  replyCount: number;
  lastActivityAt: IsoTimestamp;
};

export type Comment = {
  id: EntityId;
  authorId: EntityId;
  targetType: CommunityContentType;
  targetId: EntityId;
  body: string;
  status: ContentStatus;
  mentionRefs: MentionRef[];
  reactionCount: number;
  replyCount: number;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

export type Reply = {
  id: EntityId;
  authorId: EntityId;
  commentId: EntityId;
  body: string;
  status: ContentStatus;
  mentionRefs: MentionRef[];
  reactionCount: number;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

export type Reaction = {
  id: EntityId;
  userId: EntityId;
  targetType: CommunityContentType | "comment" | "reply";
  targetId: EntityId;
  reactionType: ReactionType;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

export type CommunityBookmark = {
  id: EntityId;
  userId: EntityId;
  targetType: CommunityContentType | "comment";
  targetId: EntityId;
  notes?: string;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

export type Hashtag = {
  id: EntityId;
  tag: string;
  slug: string;
  usageCount: number;
  trendingScore: number;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

export type Mention = {
  id: EntityId;
  mentionedUserId: EntityId;
  mentionedByUserId: EntityId;
  targetType: CommunityContentType | "comment" | "reply";
  targetId: EntityId;
  isRead: boolean;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

export type CommunityNotification = {
  id: EntityId;
  userId: EntityId;
  notificationType: NotificationType;
  title: string;
  body?: string;
  actorId?: EntityId;
  targetType?: string;
  targetId?: EntityId;
  isRead: boolean;
  readAt?: IsoTimestamp | null;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

export type ActivityFeedItem = {
  id: EntityId;
  userId: EntityId;
  activityType: ActivityType;
  actorId: EntityId;
  targetType?: string;
  targetId?: EntityId;
  summary: string;
  occurredAt: IsoTimestamp;
  metadata?: EnterpriseMetadata;
};

/** Conversation — architecture only for direct messaging. */
export type Conversation = {
  id: EntityId;
  conversationType: ConversationType;
  participantIds: EntityId[];
  title?: string;
  lastMessageAt?: IsoTimestamp | null;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Direct message — architecture only. */
export type DirectMessage = {
  id: EntityId;
  conversationId: EntityId;
  senderId: EntityId;
  body: string;
  status: MessageStatus;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Live study room — architecture only. */
export type LiveStudyRoom = {
  id: EntityId;
  communityId?: EntityId;
  hostId: EntityId;
  title: string;
  status: LiveStudyRoomStatus;
  maxParticipants: number;
  participantIds: EntityId[];
  scheduledAt?: IsoTimestamp;
  startedAt?: IsoTimestamp | null;
  endedAt?: IsoTimestamp | null;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

export type AchievementDefinition = {
  id: EntityId;
  key: string;
  name: string;
  description: string;
  category: AchievementCategory;
  xpReward: number;
  iconUrl?: string;
  criteria?: EnterpriseMetadata;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

export type UserAchievement = {
  id: EntityId;
  userId: EntityId;
  achievementId: EntityId;
  earnedAt: IsoTimestamp;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

export type BadgeDefinition = {
  id: EntityId;
  key: string;
  name: string;
  description: string;
  tier: BadgeTier;
  iconUrl?: string;
  criteria?: EnterpriseMetadata;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

export type UserBadge = {
  id: EntityId;
  userId: EntityId;
  badgeId: EntityId;
  awardedAt: IsoTimestamp;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

export type LeaderboardEntry = {
  userId: EntityId;
  displayName: string;
  avatarUrl?: string;
  rank: number;
  score: number;
  xp: number;
  expertLevel: ExpertLevel;
  period: LeaderboardPeriod;
  metadata?: EnterpriseMetadata;
};

export type LearningShare = {
  id: EntityId;
  authorId: EntityId;
  communityId?: EntityId;
  shareType: LearningShareType;
  title: string;
  description?: string;
  resourceRef: LearningResourceRef;
  certificationIds: EntityId[];
  topicIds: EntityId[];
  viewCount: number;
  saveCount: number;
  status: ContentStatus;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

export type StudySession = {
  id: EntityId;
  hostId: EntityId;
  communityId?: EntityId;
  participantIds: EntityId[];
  title: string;
  certificationId?: EntityId;
  topicIds: EntityId[];
  status: StudySessionStatus;
  scheduledAt?: IsoTimestamp;
  startedAt?: IsoTimestamp | null;
  endedAt?: IsoTimestamp | null;
  sharedResourceIds: EntityId[];
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

export type PeerReview = {
  id: EntityId;
  requesterId: EntityId;
  reviewerId: EntityId;
  targetType: CommunityContentType | LearningShareType;
  targetId: EntityId;
  status: PeerReviewStatus;
  feedback?: string;
  rating?: number;
  completedAt?: IsoTimestamp | null;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

export type ContentVote = {
  id: EntityId;
  userId: EntityId;
  targetType: typeof CommunityContentType.QUESTION | typeof CommunityContentType.ANSWER;
  targetId: EntityId;
  direction: VoteDirection;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

export type VerifiedContributor = {
  id: EntityId;
  userId: EntityId;
  certificationIds: EntityId[];
  topicIds: EntityId[];
  verificationStatus: VerificationStatus;
  verifiedAt?: IsoTimestamp | null;
  verifiedBy?: EntityId;
  contributionCount: number;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

export type ContentReport = {
  id: EntityId;
  reporterId: EntityId;
  targetType: CommunityContentType | "comment" | "reply" | "profile";
  targetId: EntityId;
  reason: ReportReason;
  description?: string;
  status: ModerationStatus;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

export type ModerationQueueItem = {
  id: EntityId;
  entityType: CommunityContentType | "comment" | "reply" | "profile" | "report";
  entityId: EntityId;
  status: ModerationStatus;
  priority: number;
  assignedModeratorId?: EntityId;
  reason?: string;
  notes?: string;
  reportId?: EntityId;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

export type CommunityRule = {
  id: EntityId;
  communityId?: EntityId;
  title: string;
  description: string;
  sortOrder: number;
  isGlobal: boolean;
  isActive: boolean;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

export type ReputationRecord = {
  id: EntityId;
  userId: EntityId;
  score: number;
  trustScore: number;
  expertLevel: ExpertLevel;
  breakdown: Record<string, number>;
  lastCalculatedAt: IsoTimestamp;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

export type VerificationRequest = {
  id: EntityId;
  userId: EntityId;
  entityType: "profile" | "contributor" | "mentor" | "instructor" | "organization";
  entityId: EntityId;
  status: VerificationStatus;
  reviewerId?: EntityId;
  notes?: string;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

export type OfficialAccount = {
  id: EntityId;
  userId: EntityId;
  organizationId?: EntityId;
  certificationId?: EntityId;
  label: string;
  isActive: boolean;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

export type ModeratorRole = {
  id: EntityId;
  userId: EntityId;
  scope: ModeratorScope;
  communityId?: EntityId;
  certificationId?: EntityId;
  organizationId?: EntityId;
  permissions: string[];
  isActive: boolean;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

export type SpamDetectionResult = {
  contentId: EntityId;
  severity: SpamSeverity;
  confidence: number;
  signals: string[];
  recommendedAction: "allow" | "flag" | "queue" | "block";
  metadata?: EnterpriseMetadata;
};

export type SearchDocument = {
  id: EntityId;
  entityType: CommunityContentType | "community" | "profile";
  entityId: EntityId;
  title?: string;
  body: string;
  tags: string[];
  certificationIds: EntityId[];
  topicIds: EntityId[];
  authorId?: EntityId;
  communityId?: EntityId;
  trendingScore: number;
  publishedAt?: IsoTimestamp;
  metadata?: EnterpriseMetadata;
};

export type RecommendationCandidate = {
  entityType: "community" | "mentor" | "discussion" | "resource" | "profile";
  entityId: EntityId;
  score: number;
  reason?: string;
  metadata?: EnterpriseMetadata;
};

export type TrendingItem = {
  entityType: CommunityContentType | "community" | "hashtag";
  entityId: EntityId;
  title?: string;
  trendingScore: number;
  velocity: number;
  period: LeaderboardPeriod;
  metadata?: EnterpriseMetadata;
};

export type AutoTagResult = {
  contentId: EntityId;
  suggestedTags: string[];
  suggestedTopicIds: EntityId[];
  suggestedCertificationIds: EntityId[];
  confidence: number;
  metadata?: EnterpriseMetadata;
};

export type AutoCategorizeResult = {
  contentId: EntityId;
  suggestedCommunityIds: EntityId[];
  suggestedCategory: string;
  confidence: number;
  metadata?: EnterpriseMetadata;
};

export type AiEnrichmentRequest = {
  contentId: EntityId;
  enrichmentTypes: import("./enums").AiEnrichmentType[];
  context?: EnterpriseMetadata;
};

export type AiEnrichmentResult = {
  contentId: EntityId;
  autoTags?: AutoTagResult;
  autoCategorize?: AutoCategorizeResult;
  trending?: TrendingItem;
  recommendations?: RecommendationCandidate[];
  metadata?: EnterpriseMetadata;
};

export type FeedPage = {
  items: ActivityFeedItem[];
  cursor?: string;
  hasMore: boolean;
};

export type FeedContentItem = {
  id: EntityId;
  contentType: CommunityContentType;
  content: Post | Question | Discussion | LearningShare;
  author: UserRef;
  community?: Community;
  score: number;
  metadata?: EnterpriseMetadata;
};
