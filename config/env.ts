/**
 * Environment variable accessors.
 * Expand with zod validation when connecting to a real backend.
 */

function getAuthSecret(): string {
  return (
    process.env.AUTH_SECRET ??
    process.env.NEXTAUTH_SECRET ??
    (process.env.NODE_ENV === "production"
      ? ""
      : "dev-auth-secret-change-in-production")
  );
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  isDev: process.env.NODE_ENV === "development",
  isProd: process.env.NODE_ENV === "production",
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  databaseUrl: process.env.DATABASE_URL,
  authSecret: getAuthSecret(),
  authUrl: process.env.AUTH_URL ?? process.env.NEXTAUTH_URL,
  authEnforce: process.env.AUTH_ENFORCE === "true",
  /** Legacy generic AI key (deprecated — use provider-specific keys). */
  aiApiKey: process.env.AI_API_KEY,
  /** OpenAI GPT provider */
  openaiApiKey: process.env.OPENAI_API_KEY,
  /** Google Gemini provider */
  geminiApiKey: process.env.GEMINI_API_KEY ?? process.env.GOOGLE_AI_API_KEY,
  /** Anthropic Claude provider */
  anthropicApiKey: process.env.ANTHROPIC_API_KEY,
  /** Default LLM provider: openai | gemini | claude */
  defaultAiProvider: process.env.DEFAULT_AI_PROVIDER ?? "openai",
  oauth: {
    google: {
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    },
    apple: {
      clientId: process.env.AUTH_APPLE_ID,
      clientSecret: process.env.AUTH_APPLE_SECRET,
    },
    microsoft: {
      clientId: process.env.AUTH_MICROSOFT_ENTRA_ID_ID,
      clientSecret: process.env.AUTH_MICROSOFT_ENTRA_ID_SECRET,
      issuer: process.env.AUTH_MICROSOFT_ENTRA_ID_ISSUER,
    },
    github: {
      clientId: process.env.AUTH_GITHUB_ID,
      clientSecret: process.env.AUTH_GITHUB_SECRET,
    },
  },
  email: {
    host: process.env.EMAIL_SERVER_HOST,
    port: Number(process.env.EMAIL_SERVER_PORT ?? 587),
    secure: process.env.EMAIL_SERVER_SECURE === "true",
    user: process.env.EMAIL_SERVER_USER,
    password: process.env.EMAIL_SERVER_PASSWORD,
    from: process.env.EMAIL_FROM ?? "ExamPilot AI <noreply@exampilot.ai>",
  },
} as const;
