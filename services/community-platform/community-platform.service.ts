/**
 * Enterprise Learning Community Platform — top-level orchestrator service.
 * Dependency injection factory for all community modules.
 */

import type {
  CommunityPlatformDependencies,
  ICommunityPlatformService,
} from "@/types/community-platform";
import { DEFAULT_COMMUNITY_PLATFORM_CONFIG } from "@/types/community-platform";

import { createCommunityAiBrainAdapter } from "./adapters/ai-brain.adapter";
import { createCommunityAiEnrichmentAdapter } from "./adapters/ai-enrichment.adapter";
import { createCommunityAiTutorAdapter } from "./adapters/ai-tutor.adapter";
import { createCommunityAuthAdapter } from "./adapters/auth.adapter";
import { createCommunityCertificationAdapter } from "./adapters/certification.adapter";
import { createCommunityContentAdapter } from "./adapters/content.adapter";
import { createCommunityMarketplaceAdapter } from "./adapters/marketplace.adapter";
import { createCommunityPlatformIntegrationAdapter } from "./adapters/platform-integration.adapter";
import { createCommunityQuestionEngineAdapter } from "./adapters/question-engine.adapter";
import { createCommunityUploadCenterAdapter } from "./adapters/upload-center.adapter";
import { createCommunityWorkflowAdapter } from "./adapters/workflow.adapter";
import { createAchievementEngine } from "./engines/achievement.engine";
import { createFeedEngine } from "./engines/feed.engine";
import { createMessagingEngine } from "./engines/messaging.engine";
import { createModerationEngine } from "./engines/moderation.engine";
import { createNotificationEngine } from "./engines/notification.engine";
import { createRecommendationEngine } from "./engines/recommendation.engine";
import { createReputationEngine } from "./engines/reputation.engine";
import { createSearchEngine } from "./engines/search.engine";
import { communityEventBus, createCommunityEventBus } from "./events/community-event-bus";
import {
  createAchievementService,
  createBadgeService,
  createLeaderboardService,
} from "./services/achievement-leaderboard.service";
import { createCommunityService } from "./services/community.service";
import { createDiscussionService, createCommentService, createReplyService } from "./services/discussion-comment.service";
import { createFollowService } from "./services/follow.service";
import { createHashtagService, createMentionService } from "./services/hashtag-mention.service";
import { createLearningShareService, createStudyTogetherService } from "./services/learning-share.service";
import {
  createCommunityRulesService,
  createModerationService,
  createModeratorRoleService,
  createOfficialAccountService,
  createReportingService,
  createReputationService,
  createVerificationService,
} from "./services/moderation-trust.service";
import { createMessagingService, createLiveStudyRoomService } from "./services/messaging-live.service";
import {
  createActivityFeedService,
  createNotificationService,
} from "./services/notification-activity.service";
import { createOrganizationProfileService } from "./services/organization-profile.service";
import {
  createPeerReviewService,
  createVerifiedContributorService,
  createVotingService,
} from "./services/peer-voting.service";
import { createPostService } from "./services/post.service";
import { createProfileService } from "./services/profile.service";
import { createAnswerService, createQuestionService } from "./services/question-answer.service";
import { createBookmarkService, createReactionService } from "./services/reaction-bookmark.service";
import {
  createAiTaggingService,
  createRecommendationService,
  createSearchService,
  createTrendingService,
} from "./services/search-recommendation.service";
import { prismaCommunityStore } from "@/lib/repositories/default-stores";
import {
  createInMemoryCommunityStore,
} from "./store/in-memory-community.store";

export type { CommunityPlatformDependencies };

export function createCommunityPlatformService(
  deps: CommunityPlatformDependencies = {}
): ICommunityPlatformService {
  const config = { ...DEFAULT_COMMUNITY_PLATFORM_CONFIG, ...deps.config };
  const store = deps.store ?? prismaCommunityStore;
  const eventBus = deps.eventBus ?? communityEventBus;

  const authAdapter = deps.authAdapter ?? createCommunityAuthAdapter();
  const marketplaceAdapter =
    deps.marketplaceAdapter ?? createCommunityMarketplaceAdapter(deps.marketplaceService);
  const workflowAdapter =
    deps.workflowAdapter ?? createCommunityWorkflowAdapter(deps.workflowService);
  const contentAdapter = deps.contentAdapter ?? createCommunityContentAdapter();
  const aiBrainAdapter =
    deps.aiBrainAdapter ?? createCommunityAiBrainAdapter(deps.aiBrainContext);
  const aiTutorAdapter =
    deps.aiTutorAdapter ?? createCommunityAiTutorAdapter(deps.aiTutorService);
  const questionEngineAdapter =
    deps.questionEngineAdapter ?? createCommunityQuestionEngineAdapter(deps.questionEngine);
  const uploadCenterAdapter =
    deps.uploadCenterAdapter ?? createCommunityUploadCenterAdapter(deps.uploadService);
  const certificationAdapter =
    deps.certificationAdapter ??
    createCommunityCertificationAdapter(deps.certificationService);
  const platformIntegrationAdapter =
    deps.platformIntegrationAdapter ??
    createCommunityPlatformIntegrationAdapter(deps.platformIntegrationService);
  const aiEnrichmentAdapter =
    deps.aiEnrichmentAdapter ?? createCommunityAiEnrichmentAdapter();

  void authAdapter;
  void marketplaceAdapter;
  void workflowAdapter;
  void contentAdapter;
  void aiBrainAdapter;
  void aiTutorAdapter;
  void questionEngineAdapter;
  void certificationAdapter;
  void platformIntegrationAdapter;

  const feedEngine = createFeedEngine();
  const reputationEngine = createReputationEngine();
  const achievementEngine = createAchievementEngine({
    xpPerPost: config.xpPerPost,
    xpPerAnswer: config.xpPerAnswer,
    xpPerAcceptedAnswer: config.xpPerAcceptedAnswer,
  });
  const moderationEngine = createModerationEngine();
  const recommendationEngine = createRecommendationEngine();
  const searchEngine = createSearchEngine();
  const notificationEngine = createNotificationEngine();
  const messagingEngine = createMessagingEngine();

  const profile = createProfileService({ store, eventBus });
  const organizationProfile = createOrganizationProfileService(store);
  const follow = createFollowService({ store, eventBus });
  const community = createCommunityService({ store, eventBus });
  const post = createPostService({ store, moderationEngine, eventBus });
  const question = createQuestionService({ store, eventBus });
  const answer = createAnswerService({ store, eventBus });
  const discussion = createDiscussionService({ store, eventBus });
  const comment = createCommentService({ store, eventBus });
  const reply = createReplyService({ store, eventBus });
  const reaction = createReactionService({ store, eventBus });
  const bookmark = createBookmarkService(store);
  const hashtag = createHashtagService(store);
  const mention = createMentionService(store);
  const notification = createNotificationService({ store, notificationEngine, eventBus });
  const activityFeed = createActivityFeedService({ store, feedEngine });
  const messaging = createMessagingService(store, messagingEngine);
  const liveStudyRoom = createLiveStudyRoomService(store);
  const achievement = createAchievementService({ store, achievementEngine, eventBus });
  const badge = createBadgeService({ store, achievementEngine, eventBus });
  const leaderboard = createLeaderboardService({ store, reputationEngine });
  const learningShare = createLearningShareService({ store, uploadCenterAdapter, eventBus });
  const studyTogether = createStudyTogetherService({ store, eventBus });
  const peerReview = createPeerReviewService({ store, eventBus });
  const voting = createVotingService({ store, eventBus });
  const verifiedContributor = createVerifiedContributorService(store);
  const reporting = createReportingService({ store, moderationEngine, eventBus });
  const moderation = createModerationService({ store, moderationEngine, eventBus });
  const communityRules = createCommunityRulesService(store);
  const reputation = createReputationService({ store, reputationEngine });
  const verification = createVerificationService({ store, eventBus });
  const officialAccount = createOfficialAccountService(store);
  const moderatorRole = createModeratorRoleService(store);
  const search = createSearchService({ store, searchEngine });
  const recommendation = createRecommendationService({
    store,
    recommendationEngine,
    aiEnrichmentAdapter,
  });
  const aiTagging = createAiTaggingService(aiEnrichmentAdapter);
  const trending = createTrendingService(aiEnrichmentAdapter);

  return {
    profile,
    organizationProfile,
    follow,
    community,
    post,
    question,
    answer,
    discussion,
    comment,
    reply,
    reaction,
    bookmark,
    hashtag,
    mention,
    notification,
    activityFeed,
    messaging,
    liveStudyRoom,
    achievement,
    badge,
    leaderboard,
    learningShare,
    studyTogether,
    peerReview,
    voting,
    verifiedContributor,
    reporting,
    moderation,
    communityRules,
    reputation,
    verification,
    officialAccount,
    moderatorRole,
    search,
    recommendation,
    aiTagging,
    trending,
    feedEngine,
    reputationEngine,
    achievementEngine,
    moderationEngine,
    recommendationEngine,
    searchEngine,
    notificationEngine,
    messagingEngine,
  };
}

export const communityPlatformService = createCommunityPlatformService();

export {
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
};
