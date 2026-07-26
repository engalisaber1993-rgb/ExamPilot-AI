/** Supported LLM provider identifiers for the AI engine. */
export const AIProviderId = {
  OPENAI: "openai",
  GEMINI: "gemini",
  CLAUDE: "claude",
} as const;

export type AIProviderId = (typeof AIProviderId)[keyof typeof AIProviderId];

/** AI persona modes routed by the AI Brain. */
export const AIPersona = {
  TUTOR: "tutor",
  MENTOR: "mentor",
  COACH: "coach",
} as const;

export type AIPersona = (typeof AIPersona)[keyof typeof AIPersona];

/** Common AI engine error codes. */
export const AIEngineErrorCode = {
  PROVIDER_UNAVAILABLE: "PROVIDER_UNAVAILABLE",
  PROVIDER_ERROR: "PROVIDER_ERROR",
  RETRY_EXHAUSTED: "RETRY_EXHAUSTED",
  VALIDATION_FAILED: "VALIDATION_FAILED",
  CONVERSATION_NOT_FOUND: "CONVERSATION_NOT_FOUND",
  UNAUTHORIZED: "UNAUTHORIZED",
} as const;

export type AIEngineErrorCode =
  (typeof AIEngineErrorCode)[keyof typeof AIEngineErrorCode];
