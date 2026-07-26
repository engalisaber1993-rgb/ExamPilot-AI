/**
 * AI Brain router — selects persona, provider, and prompt strategy.
 */

import { aiBrainService } from "@/services/ai-brain";
import type {
  AICertificationContext,
  AIChatMessage,
  AIChatRequest,
  AICoachRequest,
  AIMentorPlanRequest,
} from "@/types/ai-engine";
import { AIPersona } from "@/types/ai-engine";

import { buildCoachPrompt, buildMentorPlanPrompt, buildSystemPrompt } from "../prompts/system-prompts";

export type RoutedChatRequest = {
  systemPrompt: string;
  messages: AIChatMessage[];
  temperature?: number;
  maxTokens?: number;
  providerId?: string;
  certificationContext?: AICertificationContext;
};

function enrichContextFromBrain(
  base: AICertificationContext | undefined
): AICertificationContext {
  const brain = aiBrainService.analyzeFromLegacy();
  const weakTopics = brain.progressAnalysis.weakDomains.map((d) => d.domainName);

  return {
    certificationId: base?.certificationId ?? brain.profile.targetCertificationId,
    certificationName: base?.certificationName ?? "CFM",
    topicId: base?.topicId,
    topicName: base?.topicName,
    domainName: base?.domainName,
    readinessScore: base?.readinessScore ?? brain.readiness.readinessScore,
    weakTopics: base?.weakTopics ?? weakTopics,
    examDate: base?.examDate ?? brain.profile.targetExamDate,
  };
}

export const aiBrainRouter = {
  routeChat(request: AIChatRequest): RoutedChatRequest {
    const certificationContext = enrichContextFromBrain(request.certificationContext);
    const systemPrompt = buildSystemPrompt(
      request.persona,
      certificationContext,
      request.languageCode ?? "en-US"
    );
    const history = request.messages ?? [];

    return {
      systemPrompt,
      messages: [...history, { role: "user", content: request.message }],
      temperature: request.temperature,
      maxTokens: request.maxTokens,
      providerId: request.providerId,
      certificationContext,
    };
  },

  routeMentorPlan(request: AIMentorPlanRequest): RoutedChatRequest {
    const certificationContext = enrichContextFromBrain(request.certificationContext);
    const systemPrompt = buildMentorPlanPrompt(
      certificationContext,
      request.languageCode ?? "en-US"
    );

    return {
      systemPrompt,
      messages: [
        {
          role: "user",
          content:
            "Generate my personalized weekly study plan based on my current progress and exam timeline.",
        },
      ],
      temperature: request.temperature ?? 0.5,
      maxTokens: request.maxTokens ?? 4096,
      certificationContext,
    };
  },

  routeCoach(request: AICoachRequest): RoutedChatRequest {
    const certificationContext = enrichContextFromBrain(request.certificationContext);
    const brain = aiBrainService.analyzeFromLegacy();
    const topRec = [
      ...brain.recommendations.studyToday,
      ...brain.recommendations.toReview,
      ...brain.recommendations.toPractice,
    ]
      .slice(0, 3)
      .map((item) => `${item.priority}: ${item.title} — ${item.description}`)
      .join("\n");

    const systemPrompt = buildCoachPrompt(
      certificationContext,
      request.languageCode ?? "en-US"
    );

    return {
      systemPrompt,
      messages: [
        {
          role: "user",
          content: `Generate today's coaching insights. Current rule-based recommendations:\n${topRec}`,
        },
      ],
      temperature: request.temperature ?? 0.6,
      maxTokens: request.maxTokens ?? 2048,
      certificationContext,
    };
  },

  resolvePersonaFromPath(path: string): AIPersona {
    if (path.includes("mentor")) {
      return AIPersona.MENTOR;
    }
    if (path.includes("coach")) {
      return AIPersona.COACH;
    }
    return AIPersona.TUTOR;
  },
};
