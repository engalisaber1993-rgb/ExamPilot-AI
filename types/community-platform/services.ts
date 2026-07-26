/**
 * Enterprise Learning Community Platform — service and engine interface contracts.
 */

import type { PaginatedResult } from "./common";
import type { CommunityAdapterDependencies } from "./integration";
import type {
  AchievementDefinition,
  ActivityFeedItem,
  Answer,
  AutoCategorizeResult,
  AutoTagResult,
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
  FeedContentItem,
  FeedPage,
  FollowRelation,
  Hashtag,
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
  SpamDetectionResult,
  StudySession,
  TrendingItem,
  UserAchievement,
  UserBadge,
  VerifiedContributor,
  VerificationRequest,
  AiEnrichmentRequest,
  AiEnrichmentResult,
  RecommendationCandidate,
} from "./models";
import type {
  AchievementQuery,
  ActivityFeedQuery,
  BookmarkQuery,
  CommentQuery,
  CommunityQuery,
  CommunityRuleQuery,
  ContentQuery,
  ConversationQuery,
  FeedQuery,
  FollowQuery,
  HashtagQuery,
  LeaderboardQuery,
  LearningShareQuery,
  MemberQuery,
  MentionQuery,
  MessageQuery,
  ModerationQuery,
  ModeratorRoleQuery,
  NotificationQuery,
  OfficialAccountQuery,
  PeerReviewQuery,
  ProfileQuery,
  ReactionQuery,
  RecommendationQuery,
  ReplyQuery,
  ReportQuery,
  ReputationQuery,
  SearchQuery,
  StudySessionQuery,
  TrendingQuery,
  VerificationQuery,
  VerifiedContributorQuery,
  VoteQuery,
} from "./queries";
import type { CommunityServiceResult } from "./result";
import type { ICommunityStore } from "./store";
import type { ICommunityEventBus } from "./events";

/** Profile service — all profile types. */
export interface IProfileService {
  create(input: Omit<CommunityProfile, "id" | "createdAt" | "updatedAt" | "followerCount" | "followingCount" | "postCount" | "reputationScore" | "trustScore">): Promise<CommunityServiceResult<CommunityProfile>>;
  update(id: string, patch: Partial<CommunityProfile>): Promise<CommunityServiceResult<CommunityProfile>>;
  getById(id: string): Promise<CommunityServiceResult<CommunityProfile>>;
  getByUserId(userId: string): Promise<CommunityServiceResult<CommunityProfile | null>>;
  getBySlug(slug: string): Promise<CommunityServiceResult<CommunityProfile>>;
  list(query?: ProfileQuery): Promise<CommunityServiceResult<PaginatedResult<CommunityProfile>>>;
}

/** Organization profile service. */
export interface IOrganizationProfileService {
  create(input: Omit<OrganizationProfile, "id" | "createdAt" | "updatedAt" | "memberCount" | "communityIds">): Promise<CommunityServiceResult<OrganizationProfile>>;
  update(id: string, patch: Partial<OrganizationProfile>): Promise<CommunityServiceResult<OrganizationProfile>>;
  getById(id: string): Promise<CommunityServiceResult<OrganizationProfile>>;
  getBySlug(slug: string): Promise<CommunityServiceResult<OrganizationProfile>>;
  list(query?: ProfileQuery): Promise<CommunityServiceResult<PaginatedResult<OrganizationProfile>>>;
}

/** Follow service. */
export interface IFollowService {
  follow(followerId: string, followingId: string): Promise<CommunityServiceResult<FollowRelation>>;
  unfollow(followerId: string, followingId: string): Promise<CommunityServiceResult<void>>;
  getFollowers(userId: string, query?: FollowQuery): Promise<CommunityServiceResult<PaginatedResult<FollowRelation>>>;
  getFollowing(userId: string, query?: FollowQuery): Promise<CommunityServiceResult<PaginatedResult<FollowRelation>>>;
  isFollowing(followerId: string, followingId: string): Promise<CommunityServiceResult<boolean>>;
}

/** Community service — communities, study groups, certification/topic communities. */
export interface ICommunityService {
  create(input: Omit<Community, "id" | "createdAt" | "updatedAt" | "memberCount" | "postCount">): Promise<CommunityServiceResult<Community>>;
  update(id: string, patch: Partial<Community>): Promise<CommunityServiceResult<Community>>;
  getById(id: string): Promise<CommunityServiceResult<Community>>;
  getBySlug(slug: string): Promise<CommunityServiceResult<Community>>;
  list(query?: CommunityQuery): Promise<CommunityServiceResult<PaginatedResult<Community>>>;
  join(communityId: string, userId: string, role?: CommunityMember["role"]): Promise<CommunityServiceResult<CommunityMember>>;
  leave(communityId: string, userId: string): Promise<CommunityServiceResult<void>>;
  listMembers(query: MemberQuery): Promise<CommunityServiceResult<PaginatedResult<CommunityMember>>>;
}

/** Post service. */
export interface IPostService {
  create(input: Omit<Post, "id" | "createdAt" | "updatedAt" | "reactionCount" | "commentCount" | "viewCount" | "isPinned" | "isVerified">): Promise<CommunityServiceResult<Post>>;
  update(id: string, patch: Partial<Post>): Promise<CommunityServiceResult<Post>>;
  getById(id: string): Promise<CommunityServiceResult<Post>>;
  list(query?: ContentQuery): Promise<CommunityServiceResult<PaginatedResult<Post>>>;
  publish(id: string): Promise<CommunityServiceResult<Post>>;
}

/** Question service. */
export interface IQuestionService {
  create(input: Omit<Question, "id" | "createdAt" | "updatedAt" | "reactionCount" | "commentCount" | "viewCount" | "answerCount" | "isResolved" | "isPinned" | "isVerified">): Promise<CommunityServiceResult<Question>>;
  getById(id: string): Promise<CommunityServiceResult<Question>>;
  list(query?: ContentQuery): Promise<CommunityServiceResult<PaginatedResult<Question>>>;
  acceptAnswer(questionId: string, answerId: string): Promise<CommunityServiceResult<Question>>;
}

/** Answer service. */
export interface IAnswerService {
  create(input: Omit<Answer, "id" | "createdAt" | "updatedAt" | "reactionCount" | "commentCount" | "viewCount" | "isAccepted" | "isVerified" | "isPinned">): Promise<CommunityServiceResult<Answer>>;
  getById(id: string): Promise<CommunityServiceResult<Answer>>;
  listByQuestion(questionId: string): Promise<CommunityServiceResult<Answer[]>>;
  list(query?: ContentQuery): Promise<CommunityServiceResult<PaginatedResult<Answer>>>;
}

/** Discussion service. */
export interface IDiscussionService {
  create(input: Omit<Discussion, "id" | "createdAt" | "updatedAt" | "reactionCount" | "commentCount" | "viewCount" | "replyCount" | "lastActivityAt" | "isPinned" | "isVerified">): Promise<CommunityServiceResult<Discussion>>;
  getById(id: string): Promise<CommunityServiceResult<Discussion>>;
  list(query?: ContentQuery): Promise<CommunityServiceResult<PaginatedResult<Discussion>>>;
}

/** Comment service. */
export interface ICommentService {
  create(input: Omit<Comment, "id" | "createdAt" | "updatedAt" | "reactionCount" | "replyCount">): Promise<CommunityServiceResult<Comment>>;
  getById(id: string): Promise<CommunityServiceResult<Comment>>;
  list(query?: CommentQuery): Promise<CommunityServiceResult<PaginatedResult<Comment>>>;
}

/** Reply service. */
export interface IReplyService {
  create(input: Omit<Reply, "id" | "createdAt" | "updatedAt" | "reactionCount">): Promise<CommunityServiceResult<Reply>>;
  list(query: ReplyQuery): Promise<CommunityServiceResult<PaginatedResult<Reply>>>;
}

/** Reaction service. */
export interface IReactionService {
  add(userId: string, targetType: Reaction["targetType"], targetId: string, reactionType: Reaction["reactionType"]): Promise<CommunityServiceResult<Reaction>>;
  remove(userId: string, targetType: Reaction["targetType"], targetId: string): Promise<CommunityServiceResult<void>>;
  list(query?: ReactionQuery): Promise<CommunityServiceResult<PaginatedResult<Reaction>>>;
}

/** Bookmark service. */
export interface IBookmarkService {
  add(userId: string, targetType: CommunityBookmark["targetType"], targetId: string, notes?: string): Promise<CommunityServiceResult<CommunityBookmark>>;
  remove(userId: string, targetType: CommunityBookmark["targetType"], targetId: string): Promise<CommunityServiceResult<void>>;
  list(query: BookmarkQuery): Promise<CommunityServiceResult<PaginatedResult<CommunityBookmark>>>;
}

/** Hashtag service. */
export interface IHashtagService {
  getOrCreate(tag: string): Promise<CommunityServiceResult<Hashtag>>;
  list(query?: HashtagQuery): Promise<CommunityServiceResult<PaginatedResult<Hashtag>>>;
  extractFromContent(body: string): import("./common").HashtagRef[];
}

/** Mention service. */
export interface IMentionService {
  create(input: Omit<Mention, "id" | "createdAt" | "updatedAt" | "isRead">): Promise<CommunityServiceResult<Mention>>;
  list(query: MentionQuery): Promise<CommunityServiceResult<PaginatedResult<Mention>>>;
  markRead(id: string): Promise<CommunityServiceResult<Mention>>;
  parseMentions(body: string): import("./common").MentionRef[];
}

/** Notification service. */
export interface INotificationService {
  send(input: Omit<CommunityNotification, "id" | "createdAt" | "updatedAt" | "isRead" | "readAt">): Promise<CommunityServiceResult<CommunityNotification>>;
  list(query: NotificationQuery): Promise<CommunityServiceResult<PaginatedResult<CommunityNotification>>>;
  markRead(id: string): Promise<CommunityServiceResult<CommunityNotification>>;
  markAllRead(userId: string): Promise<CommunityServiceResult<number>>;
}

/** Activity feed service. */
export interface IActivityFeedService {
  record(input: Omit<ActivityFeedItem, "id">): Promise<CommunityServiceResult<ActivityFeedItem>>;
  getFeed(query: ActivityFeedQuery): Promise<CommunityServiceResult<FeedPage>>;
}

/** Messaging service — architecture only. */
export interface IMessagingService {
  createConversation(input: Omit<Conversation, "id" | "createdAt" | "updatedAt" | "lastMessageAt">): Promise<CommunityServiceResult<Conversation>>;
  sendMessage(input: Omit<DirectMessage, "id" | "createdAt" | "updatedAt" | "status">): Promise<CommunityServiceResult<DirectMessage>>;
  listConversations(query: ConversationQuery): Promise<CommunityServiceResult<PaginatedResult<Conversation>>>;
  listMessages(query: MessageQuery): Promise<CommunityServiceResult<PaginatedResult<DirectMessage>>>;
}

/** Live study room service — architecture only. */
export interface ILiveStudyRoomService {
  create(input: Omit<LiveStudyRoom, "id" | "createdAt" | "updatedAt" | "participantIds" | "startedAt" | "endedAt">): Promise<CommunityServiceResult<LiveStudyRoom>>;
  join(roomId: string, userId: string): Promise<CommunityServiceResult<LiveStudyRoom>>;
  leave(roomId: string, userId: string): Promise<CommunityServiceResult<LiveStudyRoom>>;
  getById(id: string): Promise<CommunityServiceResult<LiveStudyRoom>>;
}

/** Achievement service. */
export interface IAchievementService {
  define(input: Omit<AchievementDefinition, "id" | "createdAt" | "updatedAt">): Promise<CommunityServiceResult<AchievementDefinition>>;
  award(userId: string, achievementId: string): Promise<CommunityServiceResult<UserAchievement>>;
  listDefinitions(query?: AchievementQuery): Promise<CommunityServiceResult<PaginatedResult<AchievementDefinition>>>;
  listUserAchievements(userId: string): Promise<CommunityServiceResult<UserAchievement[]>>;
}

/** Badge service. */
export interface IBadgeService {
  define(input: Omit<BadgeDefinition, "id" | "createdAt" | "updatedAt">): Promise<CommunityServiceResult<BadgeDefinition>>;
  award(userId: string, badgeId: string): Promise<CommunityServiceResult<UserBadge>>;
  listUserBadges(userId: string): Promise<CommunityServiceResult<UserBadge[]>>;
}

/** Leaderboard service. */
export interface ILeaderboardService {
  getRankings(query: LeaderboardQuery): Promise<CommunityServiceResult<PaginatedResult<LeaderboardEntry>>>;
  getUserRank(userId: string, period: LeaderboardQuery["period"]): Promise<CommunityServiceResult<LeaderboardEntry | null>>;
  refresh(period: LeaderboardQuery["period"]): Promise<CommunityServiceResult<number>>;
}

/** Learning share service. */
export interface ILearningShareService {
  share(input: Omit<LearningShare, "id" | "createdAt" | "updatedAt" | "viewCount" | "saveCount">): Promise<CommunityServiceResult<LearningShare>>;
  getById(id: string): Promise<CommunityServiceResult<LearningShare>>;
  list(query?: LearningShareQuery): Promise<CommunityServiceResult<PaginatedResult<LearningShare>>>;
}

/** Study together service. */
export interface IStudyTogetherService {
  createSession(input: Omit<StudySession, "id" | "createdAt" | "updatedAt" | "participantIds" | "startedAt" | "endedAt" | "sharedResourceIds">): Promise<CommunityServiceResult<StudySession>>;
  join(sessionId: string, userId: string): Promise<CommunityServiceResult<StudySession>>;
  start(sessionId: string): Promise<CommunityServiceResult<StudySession>>;
  complete(sessionId: string): Promise<CommunityServiceResult<StudySession>>;
  list(query?: StudySessionQuery): Promise<CommunityServiceResult<PaginatedResult<StudySession>>>;
}

/** Peer review service. */
export interface IPeerReviewService {
  request(input: Omit<PeerReview, "id" | "createdAt" | "updatedAt" | "status" | "completedAt">): Promise<CommunityServiceResult<PeerReview>>;
  submit(reviewId: string, feedback: string, rating?: number): Promise<CommunityServiceResult<PeerReview>>;
  list(query?: PeerReviewQuery): Promise<CommunityServiceResult<PaginatedResult<PeerReview>>>;
}

/** Voting service. */
export interface IVotingService {
  vote(userId: string, targetType: ContentVote["targetType"], targetId: string, direction: ContentVote["direction"]): Promise<CommunityServiceResult<ContentVote>>;
  removeVote(userId: string, targetId: string): Promise<CommunityServiceResult<void>>;
  getTally(targetId: string): Promise<CommunityServiceResult<import("./common").VoteTally>>;
}

/** Verified contributor service. */
export interface IVerifiedContributorService {
  apply(input: Omit<VerifiedContributor, "id" | "createdAt" | "updatedAt" | "verificationStatus" | "contributionCount">): Promise<CommunityServiceResult<VerifiedContributor>>;
  getByUserId(userId: string): Promise<CommunityServiceResult<VerifiedContributor | null>>;
  list(query?: VerifiedContributorQuery): Promise<CommunityServiceResult<PaginatedResult<VerifiedContributor>>>;
}

/** Reporting service. */
export interface IReportingService {
  submit(input: Omit<ContentReport, "id" | "createdAt" | "updatedAt" | "status">): Promise<CommunityServiceResult<ContentReport>>;
  list(query?: ReportQuery): Promise<CommunityServiceResult<PaginatedResult<ContentReport>>>;
}

/** Moderation service. */
export interface IModerationService {
  enqueue(input: Omit<ModerationQueueItem, "id" | "createdAt" | "updatedAt" | "status" | "priority">): Promise<CommunityServiceResult<ModerationQueueItem>>;
  assign(itemId: string, moderatorId: string): Promise<CommunityServiceResult<ModerationQueueItem>>;
  approve(itemId: string, moderatorId: string, notes?: string): Promise<CommunityServiceResult<ModerationQueueItem>>;
  reject(itemId: string, moderatorId: string, notes?: string): Promise<CommunityServiceResult<ModerationQueueItem>>;
  list(query?: ModerationQuery): Promise<CommunityServiceResult<PaginatedResult<ModerationQueueItem>>>;
  detectSpam(contentId: string, body: string): Promise<CommunityServiceResult<SpamDetectionResult>>;
}

/** Community rules service. */
export interface ICommunityRulesService {
  create(input: Omit<CommunityRule, "id" | "createdAt" | "updatedAt">): Promise<CommunityServiceResult<CommunityRule>>;
  update(id: string, patch: Partial<CommunityRule>): Promise<CommunityServiceResult<CommunityRule>>;
  list(query?: CommunityRuleQuery): Promise<CommunityServiceResult<PaginatedResult<CommunityRule>>>;
}

/** Reputation service. */
export interface IReputationService {
  getByUserId(userId: string): Promise<CommunityServiceResult<ReputationRecord>>;
  recalculate(userId: string): Promise<CommunityServiceResult<ReputationRecord>>;
  adjust(userId: string, delta: number, reason: string): Promise<CommunityServiceResult<ReputationRecord>>;
}

/** Verification service. */
export interface IVerificationService {
  request(input: Omit<VerificationRequest, "id" | "createdAt" | "updatedAt" | "status">): Promise<CommunityServiceResult<VerificationRequest>>;
  approve(requestId: string, reviewerId: string): Promise<CommunityServiceResult<VerificationRequest>>;
  reject(requestId: string, reviewerId: string, notes?: string): Promise<CommunityServiceResult<VerificationRequest>>;
  list(query?: VerificationQuery): Promise<CommunityServiceResult<PaginatedResult<VerificationRequest>>>;
}

/** Official accounts service. */
export interface IOfficialAccountService {
  designate(input: Omit<OfficialAccount, "id" | "createdAt" | "updatedAt">): Promise<CommunityServiceResult<OfficialAccount>>;
  revoke(id: string): Promise<CommunityServiceResult<OfficialAccount>>;
  list(query?: OfficialAccountQuery): Promise<CommunityServiceResult<PaginatedResult<OfficialAccount>>>;
}

/** Moderator roles service. */
export interface IModeratorRoleService {
  assign(input: Omit<ModeratorRole, "id" | "createdAt" | "updatedAt">): Promise<CommunityServiceResult<ModeratorRole>>;
  revoke(id: string): Promise<CommunityServiceResult<ModeratorRole>>;
  list(query?: ModeratorRoleQuery): Promise<CommunityServiceResult<PaginatedResult<ModeratorRole>>>;
  hasPermission(userId: string, permission: string, communityId?: string): Promise<CommunityServiceResult<boolean>>;
}

/** Search service. */
export interface ISearchService {
  search(query: SearchQuery): Promise<CommunityServiceResult<PaginatedResult<SearchDocument>>>;
  reindex(entityType: SearchDocument["entityType"], entityId: string): Promise<CommunityServiceResult<SearchDocument>>;
  removeFromIndex(entityId: string): Promise<CommunityServiceResult<void>>;
}

/** Recommendation service — contracts only for AI enrichment. */
export interface IRecommendationService {
  getCommunities(query: RecommendationQuery): Promise<CommunityServiceResult<RecommendationCandidate[]>>;
  getMentors(query: RecommendationQuery): Promise<CommunityServiceResult<RecommendationCandidate[]>>;
  getDiscussions(query: RecommendationQuery): Promise<CommunityServiceResult<RecommendationCandidate[]>>;
  getResources(query: RecommendationQuery): Promise<CommunityServiceResult<RecommendationCandidate[]>>;
}

/** AI tagging service — contract only. */
export interface IAiTaggingService {
  requestEnrichment(request: AiEnrichmentRequest): Promise<CommunityServiceResult<AiEnrichmentResult>>;
  autoTag(contentId: string): Promise<CommunityServiceResult<AutoTagResult>>;
  autoCategorize(contentId: string): Promise<CommunityServiceResult<AutoCategorizeResult>>;
}

/** Trending service — contract only. */
export interface ITrendingService {
  detect(query?: TrendingQuery): Promise<CommunityServiceResult<TrendingItem[]>>;
  getHashtagTrends(query?: TrendingQuery): Promise<CommunityServiceResult<TrendingItem[]>>;
}

/** Feed engine — activity and content feed orchestration. */
export interface IFeedEngine {
  buildFeed(query: FeedQuery, items: FeedContentItem[]): FeedContentItem[];
  computeScore(item: FeedContentItem, query: FeedQuery): number;
  mergeActivityFeed(items: ActivityFeedItem[], query: ActivityFeedQuery): FeedPage;
  rankBySortMode(items: FeedContentItem[], sortMode: import("./enums").FeedSortMode): FeedContentItem[];
}

/** Reputation engine — trust and expert level computation. */
export interface IReputationEngine {
  computeScore(breakdown: Record<string, number>): number;
  computeTrustScore(reputation: ReputationRecord, flags: string[]): number;
  resolveExpertLevel(score: number, xp: number): import("./enums").ExpertLevel;
  buildBreakdown(events: Record<string, number>): Record<string, number>;
}

/** Achievement engine — XP and achievement rules. */
export interface IAchievementEngine {
  checkEligibility(userId: string, achievement: AchievementDefinition, stats: Record<string, number>): boolean;
  computeXpReward(action: string): number;
  resolveLevel(totalXp: number): number;
  shouldAwardBadge(stats: Record<string, number>, badge: BadgeDefinition): boolean;
}

/** Moderation engine — queue processing rules. */
export interface IModerationEngine {
  computePriority(entityType: ModerationQueueItem["entityType"], reason?: string): number;
  requiresModeration(content: Post | Question | Answer | Discussion): boolean;
  evaluateSpam(body: string): SpamDetectionResult;
  canAutoApprove(report: ContentReport): boolean;
}

/** Recommendation engine — discovery scoring. */
export interface IRecommendationEngine {
  scoreCommunities(communities: Community[], context: RecommendationQuery): RecommendationCandidate[];
  scoreMentors(profiles: CommunityProfile[], context: RecommendationQuery): RecommendationCandidate[];
  scoreDiscussions(items: Discussion[], context: RecommendationQuery): RecommendationCandidate[];
  scoreResources(shares: LearningShare[], context: RecommendationQuery): RecommendationCandidate[];
}

/** Search engine — indexing and ranking. */
export interface ISearchEngine {
  tokenize(query: string): string[];
  scoreDocument(doc: SearchDocument, tokens: string[]): number;
  filterDocuments(docs: SearchDocument[], query: SearchQuery): SearchDocument[];
  buildSearchDocument(entityType: SearchDocument["entityType"], entity: Record<string, unknown>): SearchDocument;
}

/** Notification engine — delivery routing. */
export interface INotificationEngine {
  shouldNotify(userId: string, notificationType: CommunityNotification["notificationType"]): boolean;
  buildNotificationPayload(type: CommunityNotification["notificationType"], context: Record<string, unknown>): Pick<CommunityNotification, "title" | "body">;
  batchNotifications(notifications: CommunityNotification[]): CommunityNotification[];
}

/** Messaging engine — architecture only. */
export interface IMessagingEngine {
  validateConversation(participantIds: string[]): CommunityServiceResult<void>;
  canSendMessage(senderId: string, conversationId: string): CommunityServiceResult<void>;
  resolveDeliveryStatus(message: DirectMessage): DirectMessage["status"];
}

/** Top-level community platform service. */
export interface ICommunityPlatformService {
  profile: IProfileService;
  organizationProfile: IOrganizationProfileService;
  follow: IFollowService;
  community: ICommunityService;
  post: IPostService;
  question: IQuestionService;
  answer: IAnswerService;
  discussion: IDiscussionService;
  comment: ICommentService;
  reply: IReplyService;
  reaction: IReactionService;
  bookmark: IBookmarkService;
  hashtag: IHashtagService;
  mention: IMentionService;
  notification: INotificationService;
  activityFeed: IActivityFeedService;
  messaging: IMessagingService;
  liveStudyRoom: ILiveStudyRoomService;
  achievement: IAchievementService;
  badge: IBadgeService;
  leaderboard: ILeaderboardService;
  learningShare: ILearningShareService;
  studyTogether: IStudyTogetherService;
  peerReview: IPeerReviewService;
  voting: IVotingService;
  verifiedContributor: IVerifiedContributorService;
  reporting: IReportingService;
  moderation: IModerationService;
  communityRules: ICommunityRulesService;
  reputation: IReputationService;
  verification: IVerificationService;
  officialAccount: IOfficialAccountService;
  moderatorRole: IModeratorRoleService;
  search: ISearchService;
  recommendation: IRecommendationService;
  aiTagging: IAiTaggingService;
  trending: ITrendingService;
  feedEngine: IFeedEngine;
  reputationEngine: IReputationEngine;
  achievementEngine: IAchievementEngine;
  moderationEngine: IModerationEngine;
  recommendationEngine: IRecommendationEngine;
  searchEngine: ISearchEngine;
  notificationEngine: INotificationEngine;
  messagingEngine: IMessagingEngine;
}

export type CommunityPlatformConfig = {
  defaultPageSize: number;
  autoModerationEnabled: boolean;
  minReputationToPost: number;
  minTrustScoreToVerify: number;
  xpPerPost: number;
  xpPerAnswer: number;
  xpPerAcceptedAnswer: number;
  trendingWindowHours: number;
};

export const DEFAULT_COMMUNITY_PLATFORM_CONFIG: CommunityPlatformConfig = {
  defaultPageSize: 20,
  autoModerationEnabled: true,
  minReputationToPost: 0,
  minTrustScoreToVerify: 50,
  xpPerPost: 10,
  xpPerAnswer: 15,
  xpPerAcceptedAnswer: 50,
  trendingWindowHours: 24,
};

export type CommunityPlatformDependencies = CommunityAdapterDependencies & {
  store?: ICommunityStore;
  config?: Partial<CommunityPlatformConfig>;
  eventBus?: ICommunityEventBus;
};

export type ProfileFactoryInput = {
  userId: string;
  profileType: import("./enums").ProfileType;
  displayName: string;
  slug: string;
};

export type CommunityFactoryInput = {
  name: string;
  slug: string;
  communityType: import("./enums").CommunityType;
  ownerId: string;
  visibility: import("./enums").CommunityVisibility;
};

export type PostFactoryInput = {
  authorId: string;
  body: string;
  communityId?: string;
  title?: string;
};
