import { logger } from "./logger";

let initialized = false;

export function initObservability(): void {
  if (initialized) return;
  initialized = true;

  logger.info("Observability initialized", {
    environment: process.env.NODE_ENV,
    sentry: !!process.env.SENTRY_DSN,
    otel: !!process.env.OTEL_EXPORTER_OTLP_ENDPOINT,
  });

  if (process.env.OTEL_EXPORTER_OTLP_ENDPOINT) {
    initOpenTelemetry();
  }

  if (process.env.SENTRY_DSN) {
    initSentry();
  }
}

function initOpenTelemetry(): void {
  logger.info("OpenTelemetry endpoint configured", {
    endpoint: process.env.OTEL_EXPORTER_OTLP_ENDPOINT,
  });
}

function initSentry(): void {
  logger.info("Sentry DSN configured");
}
