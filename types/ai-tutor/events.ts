/**
 * Enterprise AI Tutor Platform — domain events.
 */

import type { EntityId } from "@/types/certification-management";
import type { TutorEventType } from "./enums";
import type {
  TutorQuestionEnrichment,
  TutorRecommendation,
  TutorSessionSummary,
  WeakAreaSignal,
} from "./models";

/** Base tutor event envelope. */
export type TutorEventBase = {
  id: EntityId;
  type: TutorEventType;
  userId: EntityId;
  certificationId: EntityId;
  sessionId?: EntityId;
  timestamp: string;
};

export type TutorSessionStartedEvent = TutorEventBase & {
  type: TutorEventType.SESSION_STARTED;
  payload: { sessionId: EntityId; questionCount: number };
};

export type TutorSessionCompletedEvent = TutorEventBase & {
  type: TutorEventType.SESSION_COMPLETED;
  payload: { summary: TutorSessionSummary };
};

export type TutorQuestionEnrichedEvent = TutorEventBase & {
  type: TutorEventType.QUESTION_ENRICHED;
  payload: { enrichment: TutorQuestionEnrichment };
};

export type TutorWeakAreaDetectedEvent = TutorEventBase & {
  type: TutorEventType.WEAK_AREA_DETECTED;
  payload: { signals: WeakAreaSignal[] };
};

export type TutorRecommendationGeneratedEvent = TutorEventBase & {
  type: TutorEventType.RECOMMENDATION_GENERATED;
  payload: { recommendations: TutorRecommendation[] };
};

export type TutorReviewScheduledEvent = TutorEventBase & {
  type: TutorEventType.REVIEW_SCHEDULED;
  payload: { topicId: EntityId; reviewDate: string };
};

export type TutorEvent =
  | TutorSessionStartedEvent
  | TutorSessionCompletedEvent
  | TutorQuestionEnrichedEvent
  | TutorWeakAreaDetectedEvent
  | TutorRecommendationGeneratedEvent
  | TutorReviewScheduledEvent;

export type TutorEventPayloadMap = {
  [TutorEventType.SESSION_STARTED]: TutorSessionStartedEvent["payload"];
  [TutorEventType.SESSION_COMPLETED]: TutorSessionCompletedEvent["payload"];
  [TutorEventType.QUESTION_ENRICHED]: TutorQuestionEnrichedEvent["payload"];
  [TutorEventType.WEAK_AREA_DETECTED]: TutorWeakAreaDetectedEvent["payload"];
  [TutorEventType.RECOMMENDATION_GENERATED]: TutorRecommendationGeneratedEvent["payload"];
  [TutorEventType.REVIEW_SCHEDULED]: TutorReviewScheduledEvent["payload"];
};

export type TutorEventHandler<T extends TutorEvent = TutorEvent> = (
  event: T
) => void | Promise<void>;
