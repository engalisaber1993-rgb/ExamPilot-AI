/**
 * TOTP utilities — RFC 6238 implementation without external dependencies.
 */

import { createHmac, randomBytes } from "node:crypto";

import { hashToken } from "@/lib/auth/tokens";

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const BACKUP_CODE_COUNT = 8;

function base32Encode(buffer: Buffer): string {
  let bits = 0;
  let value = 0;
  let output = "";

  for (const byte of buffer) {
    value = (value << 8) | byte;
    bits += 8;

    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }

  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }

  return output;
}

function base32Decode(input: string): Buffer {
  const normalized = input.replace(/=+$/, "").toUpperCase();
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];

  for (const char of normalized) {
    const index = BASE32_ALPHABET.indexOf(char);
    if (index === -1) {
      continue;
    }

    value = (value << 5) | index;
    bits += 5;

    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }

  return Buffer.from(bytes);
}

function generateHotp(secret: Buffer, counter: number, digits = 6): string {
  const buffer = Buffer.alloc(8);
  buffer.writeBigUInt64BE(BigInt(counter));

  const hmac = createHmac("sha1", secret).update(buffer).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const code =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);

  return String(code % 10 ** digits).padStart(digits, "0");
}

export function generateTotpSecret(): string {
  return base32Encode(randomBytes(20));
}

export function buildOtpAuthUrl(email: string, secret: string): string {
  const label = encodeURIComponent(`ExamPilot AI:${email}`);
  const issuer = encodeURIComponent("ExamPilot AI");
  return `otpauth://totp/${label}?secret=${secret}&issuer=${issuer}&algorithm=SHA1&digits=6&period=30`;
}

export function generateTotpCode(secret: string, timestamp = Date.now(), period = 30): string {
  const counter = Math.floor(timestamp / 1000 / period);
  return generateHotp(base32Decode(secret), counter);
}

export function verifyTotpCode(
  email: string,
  secret: string,
  code: string,
  window = 1
): boolean {
  void email;
  const normalized = code.replace(/\s+/g, "");
  const now = Date.now();

  for (let offset = -window; offset <= window; offset += 1) {
    const timestamp = now + offset * 30_000;
    if (generateTotpCode(secret, timestamp) === normalized) {
      return true;
    }
  }

  return false;
}

export function buildTotp(email: string, secret: string): { toString(): string } {
  return {
    toString() {
      return buildOtpAuthUrl(email, secret);
    },
  };
}

export function generateBackupCodes(): string[] {
  return Array.from({ length: BACKUP_CODE_COUNT }, () =>
    randomBytes(4).toString("hex").toUpperCase()
  );
}

export function hashBackupCode(code: string): string {
  return hashToken(code.toUpperCase());
}

export function verifyBackupCode(code: string, hash: string): boolean {
  return hashBackupCode(code) === hash;
}
