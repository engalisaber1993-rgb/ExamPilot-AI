import type {
  AIConversation,
  AIConversationMessage,
  AppendMessageInput,
  CreateConversationInput,
  ListConversationsQuery,
} from "./conversation";
import type { AIChatRequest, AIChatResponse, AICoachRequest, AIMentorPlanRequest } from "./request";
import type { AIStreamChunk } from "./provider";
import type { AIEngineServiceResult } from "./result";

/** Repository contract for AI conversation persistence. */
export interface IAIConversationRepository {
  createConversation(
    input: CreateConversationInput
  ): Promise<AIEngineServiceResult<AIConversation>>;

  getConversation(
    id: string
  ): Promise<AIEngineServiceResult<AIConversation | null>>;

  listConversations(
    query: ListConversationsQuery
  ): Promise<AIEngineServiceResult<AIConversation[]>>;

  appendMessage(
    input: AppendMessageInput
  ): Promise<AIEngineServiceResult<AIConversationMessage>>;

  getMessages(
    conversationId: string
  ): Promise<AIEngineServiceResult<AIConversationMessage[]>>;
}

/** AI engine service contract — powers Tutor, Mentor, and Coach. */
export interface IAiEngine {
  chat(request: AIChatRequest): Promise<AIEngineServiceResult<AIChatResponse>>;

  streamChat(
    request: AIChatRequest
  ): AsyncGenerator<AIStreamChunk, AIEngineServiceResult<AIChatResponse>>;

  generateMentorPlan(
    request: AIMentorPlanRequest
  ): Promise<AIEngineServiceResult<AIChatResponse>>;

  generateCoachInsights(
    request: AICoachRequest
  ): Promise<AIEngineServiceResult<AIChatResponse>>;
}
