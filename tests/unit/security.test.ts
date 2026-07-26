import { describe, it, expect } from "vitest";
import { generateCsrfToken, validateCsrfToken } from "@/lib/security/csrf";
import { checkRateLimit } from "@/lib/security/rate-limit";

describe("CSRF", () => {
  it("generates and validates tokens", () => {
    const token = generateCsrfToken();
    expect(token).toBeTruthy();
    expect(validateCsrfToken(token)).toBe(true);
  });

  it("rejects invalid tokens", () => {
    expect(validateCsrfToken(null)).toBe(false);
    expect(validateCsrfToken("invalid")).toBe(false);
    expect(validateCsrfToken("a.b.c")).toBe(false);
  });
});

describe("Rate Limiting", () => {
  it("allows requests within limit", () => {
    const key = `test-${Date.now()}`;
    const result = checkRateLimit(key, 5, 60_000);
    expect(result.allowed).toBe(true);
    expect(result.remaining).toBe(4);
  });

  it("blocks requests exceeding limit", () => {
    const key = `test-block-${Date.now()}`;
    for (let i = 0; i < 3; i++) {
      checkRateLimit(key, 3, 60_000);
    }
    const blocked = checkRateLimit(key, 3, 60_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
  });
});
