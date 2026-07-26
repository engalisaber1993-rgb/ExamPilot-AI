type LogLevel = "debug" | "info" | "warn" | "error";

type LogContext = Record<string, unknown>;

const LEVEL_PRIORITY: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

function getMinLevel(): LogLevel {
  const level = process.env.LOG_LEVEL ?? "info";
  if (level === "debug" || level === "info" || level === "warn" || level === "error") {
    return level;
  }
  return "info";
}

function shouldLog(level: LogLevel): boolean {
  return LEVEL_PRIORITY[level] >= LEVEL_PRIORITY[getMinLevel()];
}

function formatEntry(
  level: LogLevel,
  message: string,
  context?: LogContext,
  error?: unknown
): string {
  const entry: Record<string, unknown> = {
    timestamp: new Date().toISOString(),
    level,
    message,
    service: "exampilot-ai",
    environment: process.env.NODE_ENV ?? "development",
    ...(context ?? {}),
  };

  if (error instanceof Error) {
    entry.error = {
      name: error.name,
      message: error.message,
      stack: error.stack,
    };
  } else if (error !== undefined) {
    entry.error = error;
  }

  return JSON.stringify(entry);
}

function write(level: LogLevel, message: string, context?: LogContext, error?: unknown): void {
  if (!shouldLog(level)) return;
  const line = formatEntry(level, message, context, error);
  if (level === "error") {
    console.error(line);
  } else if (level === "warn") {
    console.warn(line);
  } else {
    console.log(line);
  }
}

export const logger = {
  debug(message: string, context?: LogContext): void {
    write("debug", message, context);
  },
  info(message: string, context?: LogContext): void {
    write("info", message, context);
  },
  warn(message: string, context?: LogContext, error?: unknown): void {
    write("warn", message, context, error);
  },
  error(message: string, context?: LogContext, error?: unknown): void {
    write("error", message, context, error);
  },
  child(defaultContext: LogContext) {
    return {
      debug: (message: string, context?: LogContext) =>
        write("debug", message, { ...defaultContext, ...context }),
      info: (message: string, context?: LogContext) =>
        write("info", message, { ...defaultContext, ...context }),
      warn: (message: string, context?: LogContext, error?: unknown) =>
        write("warn", message, { ...defaultContext, ...context }, error),
      error: (message: string, context?: LogContext, error?: unknown) =>
        write("error", message, { ...defaultContext, ...context }, error),
    };
  },
};
