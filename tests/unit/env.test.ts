import { describe, it, expect } from "vitest";
import { parseEnv, resetEnvCache } from "@/lib/env/schema";

describe("Environment Schema", () => {
  it("parses development defaults", () => {
    resetEnvCache();
    const env = parseEnv({
      NODE_ENV: "development",
      NEXT_PUBLIC_APP_URL: "http://localhost:3000",
    });
    expect(env.NODE_ENV).toBe("development");
    expect(env.STORAGE_PROVIDER).toBe("local");
    expect(env.AUTH_ENFORCE).toBe(false);
  });

  it("requires DATABASE_URL in production", () => {
    resetEnvCache();
    expect(() =>
      parseEnv({
        NODE_ENV: "production",
        NEXT_PUBLIC_APP_URL: "https://app.exampilot.ai",
      })
    ).toThrow("DATABASE_URL");
  });

  it("validates production config with required fields", () => {
    resetEnvCache();
    const env = parseEnv({
      NODE_ENV: "production",
      NEXT_PUBLIC_APP_URL: "https://app.exampilot.ai",
      DATABASE_URL: "postgresql://user:pass@localhost:5432/exampilot",
      AUTH_SECRET: "a".repeat(32),
    });
    expect(env.NODE_ENV).toBe("production");
    expect(env.DATABASE_URL).toBeTruthy();
  });
});
