/**
 * Enterprise Learning Community Platform — notification engine.
 */

import type {
  CommunityNotification,
  INotificationEngine,
} from "@/types/community-platform";
import { NotificationType } from "@/types/community-platform";

export function createNotificationEngine(): INotificationEngine {
  return {
    shouldNotify(_userId, notificationType) {
      return notificationType !== NotificationType.SYSTEM;
    },

    buildNotificationPayload(type, context) {
      switch (type) {
        case NotificationType.FOLLOW:
          return {
            title: "New follower",
            body: `${context.displayName ?? "Someone"} started following you`,
          };
        case NotificationType.MENTION:
          return {
            title: "You were mentioned",
            body: `${context.displayName ?? "Someone"} mentioned you in a post`,
          };
        case NotificationType.ANSWER:
          return {
            title: "New answer",
            body: "Someone answered your question",
          };
        case NotificationType.REACTION:
          return {
            title: "New reaction",
            body: "Someone reacted to your content",
          };
        default:
          return { title: "Community update", body: String(context.summary ?? "") };
      }
    },

    batchNotifications(notifications) {
      return notifications;
    },
  };
}
