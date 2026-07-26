/**
 * Enterprise AI Marketplace — event contracts.
 */

import type { EntityId, IsoTimestamp } from "./common";
import type { EamEventType } from "./enums";

export type EamEventBase = {
  eventId: EntityId;
  type: EamEventType;
  timestamp: IsoTimestamp;
};

export type EamListingCreatedEvent = EamEventBase & {
  type: typeof EamEventType.LISTING_CREATED;
  listingId: EntityId;
  sellerId: EntityId;
};

export type EamListingPublishedEvent = EamEventBase & {
  type: typeof EamEventType.LISTING_PUBLISHED;
  listingId: EntityId;
};

export type EamAiScoresGeneratedEvent = EamEventBase & {
  type: typeof EamEventType.AI_SCORES_GENERATED;
  listingId: EntityId;
};

export type EamModerationResolvedEvent = EamEventBase & {
  type: typeof EamEventType.MODERATION_RESOLVED;
  listingId: EntityId;
  moderatorId: EntityId;
};

export type EamWithdrawalRequestedEvent = EamEventBase & {
  type: typeof EamEventType.WITHDRAWAL_REQUESTED;
  withdrawalId: EntityId;
  sellerId: EntityId;
};

export type EamEvent =
  | EamListingCreatedEvent
  | EamListingPublishedEvent
  | EamAiScoresGeneratedEvent
  | EamModerationResolvedEvent
  | EamWithdrawalRequestedEvent;

export type EamEventHandler = (event: EamEvent) => void | Promise<void>;

export interface IEamEventBus {
  publish(event: EamEvent): Promise<void>;
  subscribe(handler: EamEventHandler): () => void;
}
