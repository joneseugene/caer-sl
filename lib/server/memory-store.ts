import "server-only";

/**
 * A process-wide in-memory store, kept across hot reloads in development.
 *
 * TEMPORARY: data is lost on restart and is not shared between server
 * instances. Each repository that uses this has one file to swap for a
 * database-backed version; nothing else in the app needs to change.
 */
export function memoryStore<T>(key: string, init: () => T): T {
  const g = globalThis as unknown as Record<string, T | undefined>;
  const slot = `__caer_${key}`;
  g[slot] ??= init();
  return g[slot] as T;
}
