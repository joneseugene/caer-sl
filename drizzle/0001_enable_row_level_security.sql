-- Supabase exposes tables in the public schema through its REST API.
-- Turning on row level security with no policies blocks that API for the anon
-- and authenticated roles. The app connects as the database owner, which is
-- not affected, so only the app can read and write these tables.
ALTER TABLE "submissions" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "admin_credentials" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "password_reset_tokens" ENABLE ROW LEVEL SECURITY;
