/**
 * Enterprise Learning Community Platform — module barrel export.
 */

export {
  communityPlatformService,
  createCommunityPlatformService,
  createCommunityEventBus,
  communityEventBus,
  createInMemoryCommunityStore,
  prismaCommunityStore,
  createCommunityAuthAdapter,
  createCommunityMarketplaceAdapter,
  createCommunityWorkflowAdapter,
  createCommunityContentAdapter,
  createCommunityAiBrainAdapter,
  createCommunityAiTutorAdapter,
  createCommunityQuestionEngineAdapter,
  createCommunityUploadCenterAdapter,
  createCommunityCertificationAdapter,
  createCommunityPlatformIntegrationAdapter,
  createCommunityAiEnrichmentAdapter,
  type CommunityPlatformDependencies,
} from "./community-platform.service";

export { createProfileService } from "./services/profile.service";
export { createOrganizationProfileService } from "./services/organization-profile.service";
export { createFollowService } from "./services/follow.service";
export { createCommunityService } from "./services/community.service";
export { createPostService } from "./services/post.service";
export { createQuestionService, createAnswerService } from "./services/question-answer.service";
export { createDiscussionService, createCommentService, createReplyService } from "./services/discussion-comment.service";
export { createReactionService, createBookmarkService } from "./services/reaction-bookmark.service";
export { createHashtagService, createMentionService } from "./services/hashtag-mention.service";
export { createNotificationService, createActivityFeedService } from "./services/notification-activity.service";
export { createMessagingService, createLiveStudyRoomService } from "./services/messaging-live.service";
export { createAchievementService, createBadgeService, createLeaderboardService } from "./services/achievement-leaderboard.service";
export { createLearningShareService, createStudyTogetherService } from "./services/learning-share.service";
export { createPeerReviewService, createVotingService, createVerifiedContributorService } from "./services/peer-voting.service";
export {
  createReportingService,
  createModerationService,
  createCommunityRulesService,
  createReputationService,
  createVerificationService,
  createOfficialAccountService,
  createModeratorRoleService,
} from "./services/moderation-trust.service";
export {
  createSearchService,
  createRecommendationService,
  createAiTaggingService,
  createTrendingService,
} from "./services/search-recommendation.service";

export { createFeedEngine } from "./engines/feed.engine";
export { createReputationEngine } from "./engines/reputation.engine";
export { createAchievementEngine } from "./engines/achievement.engine";
export { createModerationEngine } from "./engines/moderation.engine";
export { createRecommendationEngine } from "./engines/recommendation.engine";
export { createSearchEngine } from "./engines/search.engine";
export { createNotificationEngine } from "./engines/notification.engine";
export { createMessagingEngine } from "./engines/messaging.engine";

export {
  createCommunityProfile,
  createOrganizationProfile,
  createFollowRelation,
  createCommunityEntity,
  createCommunityMember,
  createPost,
  createQuestion,
  createAnswer,
  createDiscussion,
  createComment,
  createReply,
  createReaction,
  createCommunityBookmark,
  createHashtag,
  createMention,
  createNotification,
  createConversation,
  createDirectMessage,
  createLiveStudyRoom,
  createAchievementDefinition,
  createUserAchievement,
  createBadgeDefinition,
  createUserBadge,
  createLearningShare,
  createStudySession,
  createPeerReview,
  createContentVote,
  createVerifiedContributor,
  createContentReport,
  createModerationItem,
  createCommunityRule,
  createReputationRecord,
  createVerificationRequest,
  createOfficialAccount,
  createModeratorRole,
} from "./factory/community.factory";

export {
  createServiceError,
  success,
  failure,
  generateEntityId,
  generateEventId,
  nowIso,
  paginate,
  notFound,
  validationFailed,
  slugify,
  emptyVoteTally,
  computeVoteTally,
  emptyXpSnapshot,
  resolveExpertLevel,
  extractHashtags,
  extractMentionUserIds,
  computeLevel,
} from "./utils/community.utils";

export {
  CommunityErrorCode,
  DEFAULT_COMMUNITY_PLATFORM_CONFIG,
} from "@/types/community-platform";
