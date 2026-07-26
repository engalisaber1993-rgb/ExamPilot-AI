/**
 * Enterprise Learning Community Platform — lifecycle events.
 */

import { CommunityEventType } from "./enums";

export type CommunityEventBase = {
  eventId: string;
  type: CommunityEventType;
  timestamp: string;
};

export type ProfileCreatedEvent = CommunityEventBase & {
  type: typeof CommunityEventType.PROFILE_CREATED;
  profileId: string;
  userId: string;
};

export type ProfileUpdatedEvent = CommunityEventBase & {
  type: typeof CommunityEventType.PROFILE_UPDATED;
  profileId: string;
  userId: string;
};

export type FollowCreatedEvent = CommunityEventBase & {
  type: typeof CommunityEventType.FOLLOW_CREATED;
  followerId: string;
  followingId: string;
};

export type CommunityCreatedEvent = CommunityEventBase & {
  type: typeof CommunityEventType.COMMUNITY_CREATED;
  communityId: string;
  ownerId: string;
};

export type MemberJoinedEvent = CommunityEventBase & {
  type: typeof CommunityEventType.MEMBER_JOINED;
  communityId: string;
  userId: string;
};

export type ContentPublishedEvent = CommunityEventBase & {
  type: typeof CommunityEventType.CONTENT_PUBLISHED;
  contentId: string;
  contentType: string;
  authorId: string;
  communityId?: string;
};

export type ContentReactedEvent = CommunityEventBase & {
  type: typeof CommunityEventType.CONTENT_REACTED;
  contentId: string;
  userId: string;
  reactionType: string;
};

export type AnswerAcceptedEvent = CommunityEventBase & {
  type: typeof CommunityEventType.ANSWER_ACCEPTED;
  questionId: string;
  answerId: string;
  authorId: string;
};

export type VoteCastEvent = CommunityEventBase & {
  type: typeof CommunityEventType.VOTE_CAST;
  targetId: string;
  userId: string;
  direction: string;
};

export type AchievementEarnedEvent = CommunityEventBase & {
  type: typeof CommunityEventType.ACHIEVEMENT_EARNED;
  userId: string;
  achievementId: string;
};

export type BadgeAwardedEvent = CommunityEventBase & {
  type: typeof CommunityEventType.BADGE_AWARDED;
  userId: string;
  badgeId: string;
};

export type NotificationSentEvent = CommunityEventBase & {
  type: typeof CommunityEventType.NOTIFICATION_SENT;
  notificationId: string;
  userId: string;
};

export type ReportSubmittedEvent = CommunityEventBase & {
  type: typeof CommunityEventType.REPORT_SUBMITTED;
  reportId: string;
  reporterId: string;
  targetId: string;
};

export type ModerationQueuedEvent = CommunityEventBase & {
  type: typeof CommunityEventType.MODERATION_QUEUED;
  itemId: string;
  entityType: string;
  entityId: string;
};

export type ModerationResolvedEvent = CommunityEventBase & {
  type: typeof CommunityEventType.MODERATION_RESOLVED;
  itemId: string;
  status: string;
};

export type LearningSharedEvent = CommunityEventBase & {
  type: typeof CommunityEventType.LEARNING_SHARED;
  shareId: string;
  authorId: string;
  shareType: string;
};

export type StudySessionStartedEvent = CommunityEventBase & {
  type: typeof CommunityEventType.STUDY_SESSION_STARTED;
  sessionId: string;
  hostId: string;
};

export type PeerReviewCompletedEvent = CommunityEventBase & {
  type: typeof CommunityEventType.PEER_REVIEW_COMPLETED;
  reviewId: string;
  reviewerId: string;
};

export type CommunityEvent =
  | ProfileCreatedEvent
  | ProfileUpdatedEvent
  | FollowCreatedEvent
  | CommunityCreatedEvent
  | MemberJoinedEvent
  | ContentPublishedEvent
  | ContentReactedEvent
  | AnswerAcceptedEvent
  | VoteCastEvent
  | AchievementEarnedEvent
  | BadgeAwardedEvent
  | NotificationSentEvent
  | ReportSubmittedEvent
  | ModerationQueuedEvent
  | ModerationResolvedEvent
  | LearningSharedEvent
  | StudySessionStartedEvent
  | PeerReviewCompletedEvent;

export type CommunityEventHandler = (event: CommunityEvent) => void | Promise<void>;

export interface ICommunityEventBus {
  publish(event: CommunityEvent): Promise<void>;
  subscribe(type: CommunityEventType, handler: CommunityEventHandler): () => void;
}
