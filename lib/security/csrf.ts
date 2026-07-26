import { createHmac, randomBytes, timingSafeEqual } from "crypto";

const TOKEN_LENGTH = 32;
const TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

function getSecret(): string {
  return (
    process.env.CSRF_SECRET ??
    process.env.AUTH_SECRET ??
    "dev-csrf-secret-change-in-production"
  );
}

function sign(payload: string): string {
  return createHmac("sha256", getSecret()).update(payload).digest("hex");
}

export function generateCsrfToken(): string {
  const nonce = randomBytes(TOKEN_LENGTH).toString("hex");
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  const payload = `${nonce}.${expiresAt}`;
  const signature = sign(payload);
  return `${payload}.${signature}`;
}

export function validateCsrfToken(token: string | null | undefined): boolean {
  if (!token) return false;

  const parts = token.split(".");
  if (parts.length !== 3) return false;

  const [nonce, expiresAtStr, signature] = parts;
  if (!nonce || !expiresAtStr || !signature) return false;

  const expiresAt = Number(expiresAtStr);
  if (Number.isNaN(expiresAt) || Date.now() > expiresAt) return false;

  const payload = `${nonce}.${expiresAtStr}`;
  const expected = sign(payload);

  try {
    const sigBuf = Buffer.from(signature, "hex");
    const expBuf = Buffer.from(expected, "hex");
    if (sigBuf.length !== expBuf.length) return false;
    return timingSafeEqual(sigBuf, expBuf);
  } catch {
    return false;
  }
}

export const CSRF_HEADER = "x-csrf-token";
export const CSRF_COOKIE = "exampilot-csrf";
