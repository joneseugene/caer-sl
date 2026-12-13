import "server-only";

const DEV_SECRET = "dev-only-secret-change-me-dev-only-secret-change-me";

/**
 * Secret used to seal cookies and hash emails. Required in production.
 * Generate one with: openssl rand -base64 32
 */
export function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (secret && secret.length >= 32) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET must be set to at least 32 characters.");
  }
  return DEV_SECRET;
}

export function getAppUrl(): string {
  return process.env.APP_URL?.replace(/\/$/, "") ?? "http://localhost:3000";
}
