/**
 * Enterprise Learning Community Platform — messaging engine (architecture only).
 */

import type { DirectMessage, IMessagingEngine } from "@/types/community-platform";
import { MessageStatus } from "@/types/community-platform";

import { success, validationFailed } from "../utils/community.utils";

export function createMessagingEngine(): IMessagingEngine {
  return {
    validateConversation(participantIds) {
      if (participantIds.length < 2) {
        return validationFailed("Conversation requires at least 2 participants");
      }
      return success(undefined as void);
    },

    canSendMessage(_senderId, _conversationId) {
      return success(undefined as void);
    },

    resolveDeliveryStatus(message) {
      return message.status ?? MessageStatus.SENT;
    },
  };
}
