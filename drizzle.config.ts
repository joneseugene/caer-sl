import { defineConfig } from "drizzle-kit";

// Migrations need a direct or session connection (Supabase: port 5432).
export default defineConfig({
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: { url: process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? "" },
  strict: true,
});
