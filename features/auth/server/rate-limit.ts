import "server-only";
import { memoryStore } from "@/lib/server/memory-store";

type Bucket = { count: number; resetAt: number };
const buckets = memoryStore<Map<string, Bucket>>("rate-limit", () => new Map());

/** Fixed-window limiter. Returns false once `limit` hits are used in the window. */
export function hit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  b.count += 1;
  return b.count <= limit;
}

export function clear(key: string) {
  buckets.delete(key);
}
