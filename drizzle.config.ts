import { loadEnvConfig } from "@next/env";
import { defineConfig } from "drizzle-kit";

// drizzle-kit doesn't read .env files itself. Load them the same way Next.js
// does (.env.local, .env.development, .env), so migrations see the same values.
loadEnvConfig(process.cwd());

const url = process.env.DIRECT_URL || process.env.DATABASE_URL || "";
// `generate` works offline; commands that talk to the database need a URL.
const needsDatabase = ["migrate", "push", "pull", "studio", "check"].some((c) => process.argv.includes(c));
if (needsDatabase && !url) {
  throw new Error(
    "Set DIRECT_URL (Supabase Session pooler, port 5432) or DATABASE_URL in .env.local before running database commands.",
  );
}

// Migrations need a direct or session connection (Supabase: port 5432).
export default defineConfig({
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: { url },
  strict: true,
});
