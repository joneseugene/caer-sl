import "server-only";
import { and, eq, gt } from "drizzle-orm";
import { getDb, schema } from "@/lib/db/client";
import { memoryStore } from "@/lib/server/memory-store";
import { randomToken, sha256 } from "@/lib/server/crypto";

const TTL_MS = 30 * 60 * 1000;
/** Invitations wait longer, because people don't expect them. */
export const INVITATION_DAYS = 7;
export const INVITATION_TTL_MS = INVITATION_DAYS * 24 * 60 * 60 * 1000;
export const RESET_TOKEN_MINUTES = TTL_MS / 60000;

type ResetRecord = { adminId: string; expiresAt: Date };
const memory = () => memoryStore<Map<string, ResetRecord>>("password-reset-tokens", () => new Map());

/** Creates a one-time token (replacing older ones). Only its hash is stored. */
export async function createResetToken(adminId: string, ttlMs = TTL_MS): Promise<string> {
  const token = randomToken();
  const record = { tokenHash: sha256(token), adminId, expiresAt: new Date(Date.now() + ttlMs) };
  const db = getDb();
  if (db) {
    await db.transaction(async (tx) => {
      await tx.delete(schema.passwordResetTokens).where(eq(schema.passwordResetTokens.adminId, adminId));
      await tx.insert(schema.passwordResetTokens).values(record);
    });
  } else {
    const map = memory();
    for (const [key, rec] of map) if (rec.adminId === adminId) map.delete(key);
    map.set(record.tokenHash, record);
  }
  return token;
}

/** Returns the admin id for a valid token and burns the token, in one step. */
export async function consumeResetToken(token: string): Promise<string | null> {
  const tokenHash = sha256(token);
  const db = getDb();
  if (db) {
    const [row] = await db
      .delete(schema.passwordResetTokens)
      .where(and(eq(schema.passwordResetTokens.tokenHash, tokenHash), gt(schema.passwordResetTokens.expiresAt, new Date())))
      .returning({ adminId: schema.passwordResetTokens.adminId });
    return row?.adminId ?? null;
  }
  const map = memory();
  const rec = map.get(tokenHash);
  map.delete(tokenHash);
  return rec && rec.expiresAt > new Date() ? rec.adminId : null;
}
