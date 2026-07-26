/**
 * AI service — client-facing facade for Tutor, Mentor, and Coach.
 * Delegates LLM calls to the unified AI engine; intelligence to AI Brain.
 */

import { aiEngine } from "@/services/ai-engine";
import { aiBrainService } from "@/services/ai-brain";
import type {
  AICertificationContext,
  AIChatResponse,
  AIEngineServiceResult,
} from "@/types/ai-engine";
import { AIPersona } from "@/types/ai-engine";

export type AiChatMessage = {
  role: "user" | "assistant" | "system";
  content: string;
};

export type AiTutorRequest = {
  userId: string;
  question: string;
  topicId?: string;
  certificationId?: string;
  conversationId?: string;
  temperature?: number;
  maxTokens?: number;
  stream?: boolean;
};

export type AiMentorPlanRequest = {
  userId: string;
  certificationId?: string;
  temperature?: number;
  maxTokens?: number;
};

export type AiCoachRequest = {
  userId: string;
  certificationId?: string;
  temperature?: number;
  maxTokens?: number;
};

function buildCertificationContext(
  request: Pick<AiTutorRequest, "topicId" | "certificationId">
): AICertificationContext {
  const brain = aiBrainService.analyzeFromLegacy();
  return {
    certificationId: request.certificationId ?? brain.profile.targetCertificationId,
    certificationName: "CFM",
    topicId: request.topicId,
    readinessScore: brain.readiness.readinessScore,
    weakTopics: brain.progressAnalysis.weakDomains.map((d) => d.domainName),
  };
}

function toChatMessage(response: AIChatResponse): AiChatMessage {
  return {
    role: response.role,
    content: response.content,
  };
}

export const aiService = {
  async askTutor(request: AiTutorRequest): Promise<AIEngineServiceResult<AiChatMessage & { conversationId: string }>> {
    const result = await aiEngine.chat({
      userId: request.userId,
      persona: AIPersona.TUTOR,
      message: request.question,
      conversationId: request.conversationId,
      certificationContext: buildCertificationContext(request),
      temperature: request.temperature,
      maxTokens: request.maxTokens,
      stream: request.stream,
    });

    if (!result.success) {
      return result;
    }

    return {
      success: true,
      data: {
        ...toChatMessage(result.data),
        conversationId: result.data.conversationId,
      },
    };
  },

  async askMentor(
    request: AiMentorPlanRequest
  ): Promise<AIEngineServiceResult<AiChatMessage & { conversationId: string }>> {
    const result = await aiEngine.generateMentorPlan({
      userId: request.userId,
      certificationId: request.certificationId,
      certificationContext: {
        certificationId: request.certificationId,
        certificationName: "CFM",
      },
      temperature: request.temperature,
      maxTokens: request.maxTokens,
    });

    if (!result.success) {
      return result;
    }

    return {
      success: true,
      data: {
        ...toChatMessage(result.data),
        conversationId: result.data.conversationId,
      },
    };
  },

  async getCoachRecommendations(request: AiCoachRequest) {
    const result = await aiEngine.generateCoachInsights({
      userId: request.userId,
      certificationId: request.certificationId,
      certificationContext: {
        certificationId: request.certificationId,
        certificationName: "CFM",
      },
      temperature: request.temperature,
      maxTokens: request.maxTokens,
    });

    if (!result.success) {
      return result;
    }

    return {
      success: true as const,
      data: {
        message: toChatMessage(result.data),
        conversationId: result.data.conversationId,
        ruleBased: aiBrainService.analyzeFromLegacy().recommendations,
      },
    };
  },

  /** Delegate to AI Brain for readiness assessment */
  getReadinessAssessment() {
    const output = aiBrainService.analyzeFromLegacy();
    return output.readiness;
  },
} as const;
