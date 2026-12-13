import "server-only";
import { memoryStore } from "@/lib/server/memory-store";
import { randomToken, sha256 } from "@/lib/server/crypto";

type ResetRecord = { adminId: string; expiresAt: number };

const TTL_MS = 30 * 60 * 1000;
const tokens = memoryStore<Map<string, ResetRecord>>("password-reset-tokens", () => new Map());

/** Creates a one-time token. Only its hash is stored. */
export function createResetToken(adminId: string): string {
  for (const [key, rec] of tokens) if (rec.adminId === adminId) tokens.delete(key);
  const token = randomToken();
  tokens.set(sha256(token), { adminId, expiresAt: Date.now() + TTL_MS });
  return token;
}

/** Returns the admin id for a valid token and burns the token. */
export function consumeResetToken(token: string): string | null {
  const key = sha256(token);
  const rec = tokens.get(key);
  tokens.delete(key);
  if (!rec || rec.expiresAt < Date.now()) return null;
  return rec.adminId;
}

export function isResetTokenValid(token: string): boolean {
  const rec = tokens.get(sha256(token));
  return !!rec && rec.expiresAt >= Date.now();
}

export const RESET_TOKEN_MINUTES = TTL_MS / 60000;
