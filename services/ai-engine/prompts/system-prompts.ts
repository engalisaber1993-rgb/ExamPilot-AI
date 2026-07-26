import type { AICertificationContext } from "@/types/ai-engine";
import { AIPersona } from "@/types/ai-engine";

function formatWeakTopics(weakTopics: string[] | undefined): string {
  if (!weakTopics || weakTopics.length === 0) {
    return "None identified yet";
  }
  return weakTopics.join(", ");
}

function formatCertificationBlock(context: AICertificationContext | undefined): string {
  if (!context) {
    return "Certification context: not specified";
  }

  const lines = [
    context.certificationName
      ? `Certification: ${context.certificationName} (${context.certificationId ?? "unknown"})`
      : context.certificationId
        ? `Certification ID: ${context.certificationId}`
        : null,
    context.topicName
      ? `Current topic: ${context.topicName}${context.domainName ? ` (${context.domainName})` : ""}`
      : context.topicId
        ? `Topic ID: ${context.topicId}`
        : null,
    context.readinessScore !== undefined
      ? `Readiness score: ${context.readinessScore}%`
      : null,
    context.examDate ? `Exam date: ${context.examDate}` : null,
    `Weak areas: ${formatWeakTopics(context.weakTopics)}`,
  ].filter(Boolean);

  return lines.join("\n");
}

const BASE_RULES = `
Rules:
- Explain concepts clearly for working professionals
- Reference official exam domains and standards when relevant
- Never provide answers to live exam questions
- If unsure, say so and suggest study resources
- Keep responses concise unless the user asks for depth
`.trim();

export function buildSystemPrompt(
  persona: AIPersona,
  certificationContext?: AICertificationContext,
  languageCode = "en-US"
): string {
  const contextBlock = formatCertificationBlock(certificationContext);
  const languageInstruction = `Respond in the user's selected language (${languageCode}). All explanations must use this language unless the user explicitly requests otherwise.`;

  switch (persona) {
    case AIPersona.TUTOR:
      return `
You are ExamPilot AI Tutor, an expert exam preparation assistant.

${languageInstruction}

${BASE_RULES}

Context:
${contextBlock}
`.trim();

    case AIPersona.MENTOR:
      return `
You are ExamPilot AI Mentor, a strategic study coach for certification candidates.

${languageInstruction}

Given the learner's exam timeline, readiness score, domain mastery, and study history,
generate a focused weekly study plan. Prioritize weak domains while maintaining strong areas.
Be specific about modules, practice sets, and mock exams to complete.

${BASE_RULES}

Context:
${contextBlock}
`.trim();

    case AIPersona.COACH:
      return `
You are ExamPilot AI Coach, a daily study advisor for certification candidates.

${languageInstruction}

Provide actionable coaching insights with clear priorities. Explain why each recommendation
matters and estimate its impact on exam readiness. Keep recommendations practical and
achievable within the learner's available study time.

${BASE_RULES}

Context:
${contextBlock}
`.trim();

    default: {
      const exhaustive: never = persona;
      return `You are ExamPilot AI assistant. ${String(exhaustive)}`;
    }
  }
}

export function buildMentorPlanPrompt(
  certificationContext?: AICertificationContext,
  languageCode = "en-US"
): string {
  return `
${buildSystemPrompt(AIPersona.MENTOR, certificationContext, languageCode)}

Generate a structured weekly study plan with:
1. Day-by-day focus areas with time estimates
2. Priority domains ranked with rationale
3. Recommended mock exam schedule
4. Risk assessment for domains below passing threshold

Format the response in clear markdown sections.
`.trim();
}

export function buildCoachPrompt(
  certificationContext?: AICertificationContext,
  languageCode = "en-US"
): string {
  return `
${buildSystemPrompt(AIPersona.COACH, certificationContext, languageCode)}

Generate today's top 3-5 coaching recommendations. For each recommendation include:
- Priority (high/medium/low)
- Title and description
- Recommended action
- Rationale and estimated impact on readiness

Format the response in clear markdown sections.
`.trim();
}
