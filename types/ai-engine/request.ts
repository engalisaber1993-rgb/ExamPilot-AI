import type { AIPersona } from "./enums";
import type { AIChatMessage, AICertificationContext } from "./provider";

/** Shared chat request for Tutor, Mentor, and Coach personas. */
export type AIChatRequest = {
  userId: string;
  persona: AIPersona;
  message: string;
  conversationId?: string;
  messages?: AIChatMessage[];
  certificationContext?: AICertificationContext;
  temperature?: number;
  maxTokens?: number;
  providerId?: string;
  stream?: boolean;
  /** BCP-47 locale for AI response language. */
  languageCode?: string;
};

/** Non-streaming chat response. */
export type AIChatResponse = {
  role: "assistant";
  content: string;
  conversationId: string;
  messageId: string;
  providerId: string;
  modelId: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
};

/** Mentor plan generation request. */
export type AIMentorPlanRequest = {
  userId: string;
  certificationId?: string;
  certificationContext?: AICertificationContext;
  temperature?: number;
  maxTokens?: number;
  languageCode?: string;
};

/** Coach recommendations request. */
export type AICoachRequest = {
  userId: string;
  certificationId?: string;
  certificationContext?: AICertificationContext;
  temperature?: number;
  maxTokens?: number;
  languageCode?: string;
};
