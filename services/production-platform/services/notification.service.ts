/**
 * Enterprise Production Readiness Platform — notification services.
 */

import type {
  IEmailService,
  INotificationDispatcherService,
  IPushNotificationService,
  ISmsService,
  NotificationDispatchRequest,
  NotificationDispatchResult,
} from "@/types/production-platform";
import { NotificationChannel } from "@/types/production-platform";
import { generateEntityId, nowIso, success } from "../utils/production.utils";

function createDispatchResult(
  channel: NotificationChannel,
  status: NotificationDispatchResult["status"] = "queued"
): NotificationDispatchResult {
  return { id: generateEntityId(), channel, status, sentAt: status === "sent" ? nowIso() : undefined };
}

export function createNotificationDispatcherService(): INotificationDispatcherService {
  const stats: Record<string, number> = {};

  return {
    async dispatch(request) {
      stats[request.channel] = (stats[request.channel] ?? 0) + 1;
      return success(createDispatchResult(request.channel, "queued"));
    },

    async dispatchBatch(requests) {
      return success(requests.map((r) => createDispatchResult(r.channel, "queued")));
    },

    async getStats() {
      return success(stats);
    },
  };
}

export function createEmailService(): IEmailService {
  return {
    async send(to, subject, body) {
      return success(createDispatchResult(NotificationChannel.EMAIL, "queued"));
    },

    async getProviderStatus() {
      return success({ provider: "stub", healthy: true });
    },
  };
}

export function createSmsService(): ISmsService {
  return {
    async send(to, message) {
      return success(createDispatchResult(NotificationChannel.SMS, "queued"));
    },

    async getProviderStatus() {
      return success({ provider: "stub", healthy: true });
    },
  };
}

export function createPushNotificationService(): IPushNotificationService {
  return {
    async send(deviceToken, title, body) {
      return success(createDispatchResult(NotificationChannel.PUSH, "queued"));
    },

    async getProviderStatus() {
      return success({ provider: "stub", healthy: true });
    },
  };
}

export const notificationDispatcherService = createNotificationDispatcherService();
export const emailService = createEmailService();
export const smsService = createSmsService();
export const pushNotificationService = createPushNotificationService();
