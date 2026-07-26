/**
 * Enterprise Learning Community Platform — messaging & live study room services (architecture only).
 */

import type {
  ICommunityStore,
  ILiveStudyRoomService,
  IMessagingEngine,
  IMessagingService,
} from "@/types/community-platform";
import { LiveStudyRoomStatus } from "@/types/community-platform";

import { createConversation, createDirectMessage, createLiveStudyRoom } from "../factory/community.factory";
import { notFound, nowIso, success } from "../utils/community.utils";

export function createMessagingService(
  store: ICommunityStore,
  messagingEngine: IMessagingEngine
): IMessagingService {
  return {
    async createConversation(input) {
      const validation = messagingEngine.validateConversation(input.participantIds);
      if (!validation.success) return validation;
      return success(await store.conversations.save(createConversation(input)));
    },
    async sendMessage(input) {
      const validation = messagingEngine.canSendMessage(input.senderId, input.conversationId);
      if (!validation.success) return validation;
      return success(await store.messages.save(createDirectMessage(input)));
    },
    async listConversations(query) {
      return success(await store.conversations.list(query));
    },
    async listMessages(query) {
      return success(await store.messages.list(query));
    },
  };
}

export function createLiveStudyRoomService(store: ICommunityStore): ILiveStudyRoomService {
  return {
    async create(input) {
      return success(await store.liveStudyRooms.save(createLiveStudyRoom(input)));
    },
    async join(roomId, userId) {
      const room = await store.liveStudyRooms.findById(roomId);
      if (!room) return notFound("LiveStudyRoom", roomId);
      if (room.participantIds.length >= room.maxParticipants) {
        room.status = LiveStudyRoomStatus.FULL;
      }
      const participantIds = room.participantIds.includes(userId)
        ? room.participantIds
        : [...room.participantIds, userId];
      return success(await store.liveStudyRooms.save({ ...room, participantIds, updatedAt: nowIso() }));
    },
    async leave(roomId, userId) {
      const room = await store.liveStudyRooms.findById(roomId);
      if (!room) return notFound("LiveStudyRoom", roomId);
      return success(await store.liveStudyRooms.save({
        ...room,
        participantIds: room.participantIds.filter((id) => id !== userId),
        updatedAt: nowIso(),
      }));
    },
    async getById(id) {
      const room = await store.liveStudyRooms.findById(id);
      return room ? success(room) : notFound("LiveStudyRoom", id);
    },
  };
}
