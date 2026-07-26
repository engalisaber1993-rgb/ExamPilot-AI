import { logger } from "./logger";

type SentryContext = Record<string, unknown>;

export function captureException(error: Error, context?: SentryContext): void {
  logger.error("Exception captured", context, error);

  if (process.env.SENTRY_DSN) {
    // Sentry SDK integration point — logs structured error when SDK not installed
    logger.error("[Sentry]", { dsn: process.env.SENTRY_DSN, ...context }, error);
  }
}

export function captureMessage(message: string, level: "info" | "warning" | "error" = "info"): void {
  if (level === "error") {
    logger.error(message);
  } else if (level === "warning") {
    logger.warn(message);
  } else {
    logger.info(message);
  }
}

export function setUser(user: { id: string; email?: string }): void {
  logger.debug("Sentry user context set", { userId: user.id });
}
