/**
 * Enterprise Learning Community Platform — persistence store interfaces.
 */

import type { PaginatedResult } from "./common";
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
  ReplyQuery,
  ReportQuery,
  ReputationQuery,
  StudySessionQuery,
  VerificationQuery,
  VerifiedContributorQuery,
  VoteQuery,
} from "./queries";

export interface IProfileRepository {
  save(profile: CommunityProfile): Promise<CommunityProfile>;
  findById(id: string): Promise<CommunityProfile | null>;
  findByUserId(userId: string): Promise<CommunityProfile | null>;
  findBySlug(slug: string): Promise<CommunityProfile | null>;
  list(query?: ProfileQuery): Promise<PaginatedResult<CommunityProfile>>;
}

export interface IOrganizationProfileRepository {
  save(profile: OrganizationProfile): Promise<OrganizationProfile>;
  findById(id: string): Promise<OrganizationProfile | null>;
  findBySlug(slug: string): Promise<OrganizationProfile | null>;
  list(query?: ProfileQuery): Promise<PaginatedResult<OrganizationProfile>>;
}

export interface IFollowRepository {
  save(relation: FollowRelation): Promise<FollowRelation>;
  findById(id: string): Promise<FollowRelation | null>;
  findByPair(followerId: string, followingId: string): Promise<FollowRelation | null>;
  list(query?: FollowQuery): Promise<PaginatedResult<FollowRelation>>;
  delete(id: string): Promise<boolean>;
}

export interface ICommunityRepository {
  save(community: Community): Promise<Community>;
  findById(id: string): Promise<Community | null>;
  findBySlug(slug: string): Promise<Community | null>;
  list(query?: CommunityQuery): Promise<PaginatedResult<Community>>;
}

export interface IMemberRepository {
  save(member: CommunityMember): Promise<CommunityMember>;
  findById(id: string): Promise<CommunityMember | null>;
  findByPair(communityId: string, userId: string): Promise<CommunityMember | null>;
  list(query: MemberQuery): Promise<PaginatedResult<CommunityMember>>;
  delete(id: string): Promise<boolean>;
}

export interface IPostRepository {
  save(post: Post): Promise<Post>;
  findById(id: string): Promise<Post | null>;
  list(query?: ContentQuery): Promise<PaginatedResult<Post>>;
}

export interface IQuestionRepository {
  save(question: Question): Promise<Question>;
  findById(id: string): Promise<Question | null>;
  list(query?: ContentQuery): Promise<PaginatedResult<Question>>;
}

export interface IAnswerRepository {
  save(answer: Answer): Promise<Answer>;
  findById(id: string): Promise<Answer | null>;
  listByQuestion(questionId: string): Promise<Answer[]>;
  list(query?: ContentQuery): Promise<PaginatedResult<Answer>>;
}

export interface IDiscussionRepository {
  save(discussion: Discussion): Promise<Discussion>;
  findById(id: string): Promise<Discussion | null>;
  list(query?: ContentQuery): Promise<PaginatedResult<Discussion>>;
}

export interface ICommentRepository {
  save(comment: Comment): Promise<Comment>;
  findById(id: string): Promise<Comment | null>;
  list(query?: CommentQuery): Promise<PaginatedResult<Comment>>;
}

export interface IReplyRepository {
  save(reply: Reply): Promise<Reply>;
  findById(id: string): Promise<Reply | null>;
  list(query: ReplyQuery): Promise<PaginatedResult<Reply>>;
}

export interface IReactionRepository {
  save(reaction: Reaction): Promise<Reaction>;
  findById(id: string): Promise<Reaction | null>;
  findByUserAndTarget(userId: string, targetType: string, targetId: string): Promise<Reaction | null>;
  list(query?: ReactionQuery): Promise<PaginatedResult<Reaction>>;
  delete(id: string): Promise<boolean>;
}

export interface IBookmarkRepository {
  save(bookmark: CommunityBookmark): Promise<CommunityBookmark>;
  findByUserAndTarget(userId: string, targetType: string, targetId: string): Promise<CommunityBookmark | null>;
  list(query: BookmarkQuery): Promise<PaginatedResult<CommunityBookmark>>;
  delete(id: string): Promise<boolean>;
}

export interface IHashtagRepository {
  save(hashtag: Hashtag): Promise<Hashtag>;
  findById(id: string): Promise<Hashtag | null>;
  findByTag(tag: string): Promise<Hashtag | null>;
  list(query?: HashtagQuery): Promise<PaginatedResult<Hashtag>>;
}

export interface IMentionRepository {
  save(mention: Mention): Promise<Mention>;
  findById(id: string): Promise<Mention | null>;
  list(query: MentionQuery): Promise<PaginatedResult<Mention>>;
}

export interface INotificationRepository {
  save(notification: CommunityNotification): Promise<CommunityNotification>;
  findById(id: string): Promise<CommunityNotification | null>;
  list(query: NotificationQuery): Promise<PaginatedResult<CommunityNotification>>;
}

export interface IActivityFeedRepository {
  save(item: ActivityFeedItem): Promise<ActivityFeedItem>;
  findById(id: string): Promise<ActivityFeedItem | null>;
  list(query?: ActivityFeedQuery): Promise<PaginatedResult<ActivityFeedItem>>;
}

export interface IConversationRepository {
  save(conversation: Conversation): Promise<Conversation>;
  findById(id: string): Promise<Conversation | null>;
  list(query: ConversationQuery): Promise<PaginatedResult<Conversation>>;
}

export interface IMessageRepository {
  save(message: DirectMessage): Promise<DirectMessage>;
  findById(id: string): Promise<DirectMessage | null>;
  list(query: MessageQuery): Promise<PaginatedResult<DirectMessage>>;
}

export interface ILiveStudyRoomRepository {
  save(room: LiveStudyRoom): Promise<LiveStudyRoom>;
  findById(id: string): Promise<LiveStudyRoom | null>;
  list(query?: CommunityQuery): Promise<PaginatedResult<LiveStudyRoom>>;
}

export interface IAchievementRepository {
  saveDefinition(def: AchievementDefinition): Promise<AchievementDefinition>;
  saveUserAchievement(record: UserAchievement): Promise<UserAchievement>;
  findDefinitionById(id: string): Promise<AchievementDefinition | null>;
  listDefinitions(query?: AchievementQuery): Promise<PaginatedResult<AchievementDefinition>>;
  listUserAchievements(userId: string): Promise<UserAchievement[]>;
}

export interface IBadgeRepository {
  saveDefinition(def: BadgeDefinition): Promise<BadgeDefinition>;
  saveUserBadge(record: UserBadge): Promise<UserBadge>;
  findDefinitionById(id: string): Promise<BadgeDefinition | null>;
  listDefinitions(query?: import("./queries").BadgeQuery): Promise<PaginatedResult<BadgeDefinition>>;
  listUserBadges(userId: string): Promise<UserBadge[]>;
}

export interface ILeaderboardRepository {
  save(entry: LeaderboardEntry & { id: string }): Promise<LeaderboardEntry & { id: string }>;
  list(query: LeaderboardQuery): Promise<PaginatedResult<LeaderboardEntry>>;
}

export interface ILearningShareRepository {
  save(share: LearningShare): Promise<LearningShare>;
  findById(id: string): Promise<LearningShare | null>;
  list(query?: LearningShareQuery): Promise<PaginatedResult<LearningShare>>;
}

export interface IStudySessionRepository {
  save(session: StudySession): Promise<StudySession>;
  findById(id: string): Promise<StudySession | null>;
  list(query?: StudySessionQuery): Promise<PaginatedResult<StudySession>>;
}

export interface IPeerReviewRepository {
  save(review: PeerReview): Promise<PeerReview>;
  findById(id: string): Promise<PeerReview | null>;
  list(query?: PeerReviewQuery): Promise<PaginatedResult<PeerReview>>;
}

export interface IVoteRepository {
  save(vote: ContentVote): Promise<ContentVote>;
  findByUserAndTarget(userId: string, targetId: string): Promise<ContentVote | null>;
  list(query?: VoteQuery): Promise<PaginatedResult<ContentVote>>;
  delete(id: string): Promise<boolean>;
}

export interface IVerifiedContributorRepository {
  save(contributor: VerifiedContributor): Promise<VerifiedContributor>;
  findById(id: string): Promise<VerifiedContributor | null>;
  findByUserId(userId: string): Promise<VerifiedContributor | null>;
  list(query?: VerifiedContributorQuery): Promise<PaginatedResult<VerifiedContributor>>;
}

export interface IReportRepository {
  save(report: ContentReport): Promise<ContentReport>;
  findById(id: string): Promise<ContentReport | null>;
  list(query?: ReportQuery): Promise<PaginatedResult<ContentReport>>;
}

export interface IModerationRepository {
  save(item: ModerationQueueItem): Promise<ModerationQueueItem>;
  findById(id: string): Promise<ModerationQueueItem | null>;
  list(query?: ModerationQuery): Promise<PaginatedResult<ModerationQueueItem>>;
}

export interface ICommunityRuleRepository {
  save(rule: CommunityRule): Promise<CommunityRule>;
  findById(id: string): Promise<CommunityRule | null>;
  list(query?: CommunityRuleQuery): Promise<PaginatedResult<CommunityRule>>;
}

export interface IReputationRepository {
  save(record: ReputationRecord): Promise<ReputationRecord>;
  findByUserId(userId: string): Promise<ReputationRecord | null>;
  list(query?: ReputationQuery): Promise<PaginatedResult<ReputationRecord>>;
}

export interface IVerificationRepository {
  save(request: VerificationRequest): Promise<VerificationRequest>;
  findById(id: string): Promise<VerificationRequest | null>;
  list(query?: VerificationQuery): Promise<PaginatedResult<VerificationRequest>>;
}

export interface IOfficialAccountRepository {
  save(account: OfficialAccount): Promise<OfficialAccount>;
  findById(id: string): Promise<OfficialAccount | null>;
  findByUserId(userId: string): Promise<OfficialAccount | null>;
  list(query?: OfficialAccountQuery): Promise<PaginatedResult<OfficialAccount>>;
}

export interface IModeratorRoleRepository {
  save(role: ModeratorRole): Promise<ModeratorRole>;
  findById(id: string): Promise<ModeratorRole | null>;
  list(query?: ModeratorRoleQuery): Promise<PaginatedResult<ModeratorRole>>;
}

export interface ISearchIndexRepository {
  save(doc: SearchDocument): Promise<SearchDocument>;
  findByEntityId(entityId: string): Promise<SearchDocument | null>;
  listAll(): Promise<SearchDocument[]>;
  delete(entityId: string): Promise<boolean>;
}

/** Unified community store. */
export interface ICommunityStore {
  profiles: IProfileRepository;
  organizationProfiles: IOrganizationProfileRepository;
  follows: IFollowRepository;
  communities: ICommunityRepository;
  members: IMemberRepository;
  posts: IPostRepository;
  questions: IQuestionRepository;
  answers: IAnswerRepository;
  discussions: IDiscussionRepository;
  comments: ICommentRepository;
  replies: IReplyRepository;
  reactions: IReactionRepository;
  bookmarks: IBookmarkRepository;
  hashtags: IHashtagRepository;
  mentions: IMentionRepository;
  notifications: INotificationRepository;
  activityFeed: IActivityFeedRepository;
  conversations: IConversationRepository;
  messages: IMessageRepository;
  liveStudyRooms: ILiveStudyRoomRepository;
  achievements: IAchievementRepository;
  badges: IBadgeRepository;
  leaderboard: ILeaderboardRepository;
  learningShares: ILearningShareRepository;
  studySessions: IStudySessionRepository;
  peerReviews: IPeerReviewRepository;
  votes: IVoteRepository;
  verifiedContributors: IVerifiedContributorRepository;
  reports: IReportRepository;
  moderation: IModerationRepository;
  communityRules: ICommunityRuleRepository;
  reputation: IReputationRepository;
  verification: IVerificationRepository;
  officialAccounts: IOfficialAccountRepository;
  moderatorRoles: IModeratorRoleRepository;
  searchIndex: ISearchIndexRepository;
}
