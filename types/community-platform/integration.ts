/**
 * Enterprise Learning Community Platform — cross-platform integration contracts.
 * Adapters bridge existing engines without modifying them.
 */

import type { BrainContext } from "@/types/ai-brain";
import type { IAiTutorService } from "@/types/ai-tutor";
import type { ICertificationManagementService } from "@/types/certification-management";
import type { LearningResource } from "@/types/content";
import type { IMarketplacePlatformService } from "@/types/marketplace-platform";
import type { IPlatformIntegrationService } from "@/types/platform-integration";
import type { IQuestionEngine } from "@/types/question-engine";
import type { ILearningWorkflowService } from "@/types/learning-workflow";
import type { IUploadService } from "@/types/upload-center";

import type { LearningResourceRef } from "./common";
import type {
  AiEnrichmentRequest,
  AiEnrichmentResult,
  LearningShare,
  RecommendationCandidate,
} from "./models";
import type { CommunityServiceResult } from "./result";
import type { ICommunityEventBus } from "./events";

/** Auth adapter — user identity and permissions. */
export interface ICommunityAuthAdapter {
  resolveUserRef(userId: string): Promise<CommunityServiceResult<import("./common").UserRef>>;
  hasPermission(userId: string, permission: string): Promise<CommunityServiceResult<boolean>>;
  getOrganizationMembership(userId: string): Promise<CommunityServiceResult<string[]>>;
}

/** Marketplace adapter — community resource visibility and products. */
export interface ICommunityMarketplaceAdapter {
  getCommunityResourceIds(topicIds: string[]): Promise<CommunityServiceResult<string[]>>;
  linkLearningShare(share: LearningShare): Promise<CommunityServiceResult<string>>;
}

/** Learning workflow adapter — progress and recommendations. */
export interface ICommunityWorkflowAdapter {
  getUserProgressSnapshot(userId: string): Promise<CommunityServiceResult<Record<string, unknown>>>;
  getRecommendedTopicIds(userId: string): Promise<CommunityServiceResult<string[]>>;
}

/** Content engine adapter — resource linking. */
export interface ICommunityContentAdapter {
  resolveResource(ref: LearningResourceRef): Promise<CommunityServiceResult<LearningResource>>;
  validateResourceRef(ref: LearningResourceRef): Promise<CommunityServiceResult<void>>;
}

/** AI Brain adapter — recommendations and intelligence signals. */
export interface ICommunityAiBrainAdapter {
  getRecommendations(userId: string): Promise<CommunityServiceResult<RecommendationCandidate[]>>;
  getWeakAreaTopics(userId: string): Promise<CommunityServiceResult<string[]>>;
}

/** AI Tutor adapter — session sharing. */
export interface ICommunityAiTutorAdapter {
  resolveSessionRef(sessionId: string): Promise<CommunityServiceResult<LearningResourceRef>>;
  validateSessionShare(userId: string, sessionId: string): Promise<CommunityServiceResult<void>>;
}

/** Question engine adapter — question sharing and voting context. */
export interface ICommunityQuestionEngineAdapter {
  resolveQuestionRef(questionId: string): Promise<CommunityServiceResult<LearningResourceRef>>;
  validateQuestionShare(userId: string, questionId: string): Promise<CommunityServiceResult<void>>;
}

/** Upload center adapter — shared learning resources. */
export interface ICommunityUploadCenterAdapter {
  resolveUploadResource(resourceId: string): Promise<CommunityServiceResult<LearningResourceRef>>;
  validateSharePermission(userId: string, resourceId: string): Promise<CommunityServiceResult<void>>;
}

/** Certification adapter — certification and topic linking. */
export interface ICommunityCertificationAdapter {
  validateCertificationIds(ids: string[]): Promise<CommunityServiceResult<void>>;
  validateTopicIds(ids: string[]): Promise<CommunityServiceResult<void>>;
  getOfficialProviderIds(certificationId: string): Promise<CommunityServiceResult<string[]>>;
}

/** Platform integration adapter — cross-engine event routing. */
export interface ICommunityPlatformIntegrationAdapter {
  publishPlatformEvent(eventType: string, payload: Record<string, unknown>): Promise<CommunityServiceResult<void>>;
}

/** AI enrichment adapter — contracts only, no AI implementation. */
export interface ICommunityAiEnrichmentAdapter {
  requestEnrichment(request: AiEnrichmentRequest): Promise<CommunityServiceResult<AiEnrichmentResult>>;
  detectTrending(communityId?: string): Promise<CommunityServiceResult<import("./models").TrendingItem[]>>;
  suggestTags(contentId: string): Promise<CommunityServiceResult<import("./models").AutoTagResult>>;
  suggestCategories(contentId: string): Promise<CommunityServiceResult<import("./models").AutoCategorizeResult>>;
  recommendCommunities(userId: string): Promise<CommunityServiceResult<RecommendationCandidate[]>>;
  recommendMentors(userId: string): Promise<CommunityServiceResult<RecommendationCandidate[]>>;
  recommendDiscussions(userId: string): Promise<CommunityServiceResult<RecommendationCandidate[]>>;
  recommendResources(userId: string): Promise<CommunityServiceResult<RecommendationCandidate[]>>;
  integrateKnowledgeGraph(contentId: string): Promise<CommunityServiceResult<Record<string, unknown>>>;
}

/** Adapter dependency bag. */
export type CommunityAdapterDependencies = {
  authAdapter?: ICommunityAuthAdapter;
  marketplaceAdapter?: ICommunityMarketplaceAdapter;
  workflowAdapter?: ICommunityWorkflowAdapter;
  contentAdapter?: ICommunityContentAdapter;
  aiBrainAdapter?: ICommunityAiBrainAdapter;
  aiTutorAdapter?: ICommunityAiTutorAdapter;
  questionEngineAdapter?: ICommunityQuestionEngineAdapter;
  uploadCenterAdapter?: ICommunityUploadCenterAdapter;
  certificationAdapter?: ICommunityCertificationAdapter;
  platformIntegrationAdapter?: ICommunityPlatformIntegrationAdapter;
  aiEnrichmentAdapter?: ICommunityAiEnrichmentAdapter;
  eventBus?: ICommunityEventBus;
  /** Source services for adapter construction — not used directly by community services. */
  marketplaceService?: IMarketplacePlatformService;
  workflowService?: ILearningWorkflowService;
  aiBrainContext?: BrainContext;
  aiTutorService?: IAiTutorService;
  questionEngine?: IQuestionEngine;
  uploadService?: IUploadService;
  certificationService?: ICertificationManagementService;
  platformIntegrationService?: IPlatformIntegrationService;
};

/** Platform-level community adapter facade. */
export interface ICommunityPlatformAdapter {
  auth: ICommunityAuthAdapter;
  marketplace: ICommunityMarketplaceAdapter;
  workflow: ICommunityWorkflowAdapter;
  content: ICommunityContentAdapter;
  aiBrain: ICommunityAiBrainAdapter;
  aiTutor: ICommunityAiTutorAdapter;
  questionEngine: ICommunityQuestionEngineAdapter;
  uploadCenter: ICommunityUploadCenterAdapter;
  certification: ICommunityCertificationAdapter;
  platformIntegration: ICommunityPlatformIntegrationAdapter;
  aiEnrichment: ICommunityAiEnrichmentAdapter;
}
