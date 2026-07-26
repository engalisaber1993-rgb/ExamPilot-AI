/**
 * Enterprise Marketplace Platform — lifecycle events.
 */

import type { Money } from "./common";
import { MarketplaceEventType } from "./enums";

export type MarketplaceEventBase = {
  eventId: string;
  type: MarketplaceEventType;
  timestamp: string;
};

export type ProductCreatedEvent = MarketplaceEventBase & {
  type: typeof MarketplaceEventType.PRODUCT_CREATED;
  productId: string;
  sellerId: string;
};

export type ProductPublishedEvent = MarketplaceEventBase & {
  type: typeof MarketplaceEventType.PRODUCT_PUBLISHED;
  productId: string;
  sellerId: string;
};

export type ProductUpdatedEvent = MarketplaceEventBase & {
  type: typeof MarketplaceEventType.PRODUCT_UPDATED;
  productId: string;
};

export type ProductArchivedEvent = MarketplaceEventBase & {
  type: typeof MarketplaceEventType.PRODUCT_ARCHIVED;
  productId: string;
};

export type ReviewSubmittedEvent = MarketplaceEventBase & {
  type: typeof MarketplaceEventType.REVIEW_SUBMITTED;
  reviewId: string;
  productId: string;
  userId: string;
};

export type ReviewApprovedEvent = MarketplaceEventBase & {
  type: typeof MarketplaceEventType.REVIEW_APPROVED;
  reviewId: string;
  productId: string;
};

export type PurchaseCompletedEvent = MarketplaceEventBase & {
  type: typeof MarketplaceEventType.PURCHASE_COMPLETED;
  purchaseId: string;
  productId: string;
  userId: string;
  amount: Money;
};

export type LicenseIssuedEvent = MarketplaceEventBase & {
  type: typeof MarketplaceEventType.LICENSE_ISSUED;
  licenseId: string;
  productId: string;
  userId: string;
};

export type RevenueDistributedEvent = MarketplaceEventBase & {
  type: typeof MarketplaceEventType.REVENUE_DISTRIBUTED;
  recordId: string;
  sellerId: string;
  amount: Money;
};

export type ModerationQueuedEvent = MarketplaceEventBase & {
  type: typeof MarketplaceEventType.MODERATION_QUEUED;
  itemId: string;
  entityType: string;
  entityId: string;
};

export type ModerationResolvedEvent = MarketplaceEventBase & {
  type: typeof MarketplaceEventType.MODERATION_RESOLVED;
  itemId: string;
  status: string;
};

export type VerificationCompletedEvent = MarketplaceEventBase & {
  type: typeof MarketplaceEventType.VERIFICATION_COMPLETED;
  requestId: string;
  entityType: string;
  entityId: string;
  status: string;
};

export type DownloadRecordedEvent = MarketplaceEventBase & {
  type: typeof MarketplaceEventType.DOWNLOAD_RECORDED;
  downloadId: string;
  productId: string;
  userId: string;
};

export type MarketplaceEvent =
  | ProductCreatedEvent
  | ProductPublishedEvent
  | ProductUpdatedEvent
  | ProductArchivedEvent
  | ReviewSubmittedEvent
  | ReviewApprovedEvent
  | PurchaseCompletedEvent
  | LicenseIssuedEvent
  | RevenueDistributedEvent
  | ModerationQueuedEvent
  | ModerationResolvedEvent
  | VerificationCompletedEvent
  | DownloadRecordedEvent;

export type MarketplaceEventHandler = (event: MarketplaceEvent) => void | Promise<void>;

export interface IMarketplaceEventBus {
  publish(event: MarketplaceEvent): Promise<void>;
  subscribe(type: MarketplaceEventType, handler: MarketplaceEventHandler): () => void;
}
