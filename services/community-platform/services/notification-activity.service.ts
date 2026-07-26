/**
 * Enterprise Learning Community Platform — notification & activity feed services.
 */

import type {
  IActivityFeedService,
  ICommunityEventBus,
  ICommunityStore,
  INotificationEngine,
  INotificationService,
} from "@/types/community-platform";
import { CommunityEventType } from "@/types/community-platform";

import { createNotification } from "../factory/community.factory";
import { generateEntityId, generateEventId, notFound, nowIso, success } from "../utils/community.utils";

type NotificationServiceDeps = {
  store: ICommunityStore;
  notificationEngine: INotificationEngine;
  eventBus?: ICommunityEventBus;
};

export function createNotificationService(deps: NotificationServiceDeps): INotificationService {
  const { store, notificationEngine, eventBus } = deps;

  return {
    async send(input) {
      if (!notificationEngine.shouldNotify(input.userId, input.notificationType)) {
        return success(await store.notifications.save(createNotification(input)));
      }
      const notification = await store.notifications.save(createNotification(input));
      await eventBus?.publish({
        eventId: generateEventId(),
        type: CommunityEventType.NOTIFICATION_SENT,
        timestamp: nowIso(),
        notificationId: notification.id,
        userId: notification.userId,
      });
      return success(notification);
    },
    async list(query) {
      return success(await store.notifications.list(query));
    },
    async markRead(id) {
      const existing = await store.notifications.findById(id);
      if (!existing) return notFound("Notification", id);
      return success(await store.notifications.save({ ...existing, isRead: true, readAt: nowIso(), updatedAt: nowIso() }));
    },
    async markAllRead(userId) {
      const result = await store.notifications.list({ userId, isRead: false, pageSize: 1000 });
      let count = 0;
      for (const n of result.items) {
        await store.notifications.save({ ...n, isRead: true, readAt: nowIso(), updatedAt: nowIso() });
        count++;
      }
      return success(count);
    },
  };
}

type ActivityFeedServiceDeps = {
  store: ICommunityStore;
  feedEngine: import("@/types/community-platform").IFeedEngine;
};

export function createActivityFeedService(deps: ActivityFeedServiceDeps): IActivityFeedService {
  const { store, feedEngine } = deps;

  return {
    async record(input) {
      return success(await store.activityFeed.save({ ...input, id: generateEntityId() }));
    },
    async getFeed(query) {
      const result = await store.activityFeed.list(query);
      return success(feedEngine.mergeActivityFeed(result.items, query ?? {}));
    },
  };
}
