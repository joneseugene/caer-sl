import "server-only";
import { createHash, createHmac, randomBytes } from "node:crypto";
import { getSessionSecret } from "./env";

/** Keyed hash, so stored emails can be matched but not read back. */
export function hashIdentifier(value: string): string {
  return createHmac("sha256", getSessionSecret()).update(value.trim().toLowerCase()).digest("hex");
}

export function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function randomToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}
