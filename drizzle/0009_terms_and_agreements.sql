CREATE TABLE "legal_versions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kind" text NOT NULL,
	"version" integer NOT NULL,
	"content" jsonb NOT NULL,
	"published_at" timestamp with time zone,
	"published_by" uuid,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "survey_agreements" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email_hash" text NOT NULL,
	"section" text NOT NULL,
	"terms_id" uuid,
	"privacy_id" uuid,
	"agreed_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "submissions" ADD COLUMN "agreement_id" uuid;--> statement-breakpoint
ALTER TABLE "legal_versions" ADD CONSTRAINT "legal_versions_published_by_users_id_fk" FOREIGN KEY ("published_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "survey_agreements" ADD CONSTRAINT "survey_agreements_terms_id_legal_versions_id_fk" FOREIGN KEY ("terms_id") REFERENCES "public"."legal_versions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "survey_agreements" ADD CONSTRAINT "survey_agreements_privacy_id_legal_versions_id_fk" FOREIGN KEY ("privacy_id") REFERENCES "public"."legal_versions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "legal_versions_kind_version_unique" ON "legal_versions" USING btree ("kind","version");--> statement-breakpoint
CREATE UNIQUE INDEX "legal_versions_one_draft" ON "legal_versions" USING btree ("kind") WHERE "legal_versions"."published_at" is null;--> statement-breakpoint
CREATE INDEX "survey_agreements_terms_idx" ON "survey_agreements" USING btree ("terms_id");--> statement-breakpoint
CREATE INDEX "survey_agreements_privacy_idx" ON "survey_agreements" USING btree ("privacy_id");--> statement-breakpoint
ALTER TABLE "submissions" ADD CONSTRAINT "submissions_agreement_id_survey_agreements_id_fk" FOREIGN KEY ("agreement_id") REFERENCES "public"."survey_agreements"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
-- Keep the new tables away from Supabase's public REST API (see 0001).
ALTER TABLE "legal_versions" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "survey_agreements" ENABLE ROW LEVEL SECURITY;
