import { z } from "zod";

const storageProviderSchema = z.enum(["local", "s3", "r2", "azure", "gcs", "postgres"]);

export const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),

    DATABASE_URL: z.string().min(1).optional(),

    AUTH_SECRET: z.string().min(32).optional(),
    AUTH_URL: z.string().url().optional(),
    AUTH_ENFORCE: z
      .string()
      .optional()
      .transform((v) => v === "true"),

    // Storage
    STORAGE_PROVIDER: storageProviderSchema.default("local"),
    STORAGE_LOCAL_PATH: z.string().default(".storage"),
    STORAGE_BUCKET: z.string().optional(),
    STORAGE_REGION: z.string().optional(),
    STORAGE_ENDPOINT: z.string().optional(),
    STORAGE_ACCESS_KEY: z.string().optional(),
    STORAGE_SECRET_KEY: z.string().optional(),
    STORAGE_PUBLIC_URL: z.string().optional(),
    STORAGE_SIGNED_URL_TTL: z.coerce.number().default(3600),

    // Redis
    REDIS_URL: z.string().optional(),

    // Stripe
    STRIPE_SECRET_KEY: z.string().optional(),
    STRIPE_WEBHOOK_SECRET: z.string().optional(),
    STRIPE_PUBLISHABLE_KEY: z.string().optional(),

    // Moyasar
    MOYASAR_SECRET_KEY: z.string().optional(),
    MOYASAR_PUBLISHABLE_KEY: z.string().optional(),
    MOYASAR_WEBHOOK_SECRET: z.string().optional(),

    // VAT / Saudi invoicing
    VAT_RATE: z.coerce.number().default(0.15),
    COMPANY_VAT_NUMBER: z.string().optional(),
    COMPANY_NAME: z.string().default("ExamPilot AI"),

    // Observability
    SENTRY_DSN: z.string().optional(),
    SENTRY_ENVIRONMENT: z.string().optional(),
    OTEL_EXPORTER_OTLP_ENDPOINT: z.string().optional(),
    LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),

    // Security
    CSRF_SECRET: z.string().optional(),
    RATE_LIMIT_MAX: z.coerce.number().default(100),
    RATE_LIMIT_WINDOW_MS: z.coerce.number().default(60_000),

    // Virus scanning
    VIRUS_SCAN_ENABLED: z
      .string()
      .optional()
      .transform((v) => v === "true"),
    VIRUS_SCAN_WEBHOOK_URL: z.string().optional(),

    // AI
    OPENAI_API_KEY: z.string().optional(),
    GEMINI_API_KEY: z.string().optional(),
    ANTHROPIC_API_KEY: z.string().optional(),
    DEFAULT_AI_PROVIDER: z.enum(["openai", "gemini", "claude"]).default("openai"),
  })
  .superRefine((data, ctx) => {
    if (data.NODE_ENV === "production") {
      if (!data.DATABASE_URL) {
        ctx.addIssue({ code: "custom", message: "DATABASE_URL is required in production", path: ["DATABASE_URL"] });
      }
      if (!data.AUTH_SECRET || data.AUTH_SECRET.length < 32) {
        ctx.addIssue({ code: "custom", message: "AUTH_SECRET (min 32 chars) is required in production", path: ["AUTH_SECRET"] });
      }
    }
    if (["s3", "r2"].includes(data.STORAGE_PROVIDER) && !data.STORAGE_BUCKET) {
      ctx.addIssue({ code: "custom", message: "STORAGE_BUCKET is required for S3/R2 storage", path: ["STORAGE_BUCKET"] });
    }
  });

export type ParsedEnv = z.infer<typeof envSchema>;

let cachedEnv: ParsedEnv | null = null;

export function parseEnv(source: NodeJS.ProcessEnv = process.env): ParsedEnv {
  if (cachedEnv) return cachedEnv;

  const result = envSchema.safeParse(source);
  if (!result.success) {
    const formatted = result.error.issues
      .map((i) => `  ${i.path.join(".")}: ${i.message}`)
      .join("\n");
    throw new Error(`Invalid environment configuration:\n${formatted}`);
  }

  cachedEnv = result.data;
  return cachedEnv;
}

export function resetEnvCache(): void {
  cachedEnv = null;
}
