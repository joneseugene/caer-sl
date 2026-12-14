CREATE TABLE "survey_reviewers" (
	"user_id" uuid NOT NULL,
	"survey_id" uuid NOT NULL,
	CONSTRAINT "survey_reviewers_user_id_survey_id_pk" PRIMARY KEY("user_id","survey_id")
);
--> statement-breakpoint
CREATE TABLE "surveys" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"edition" text NOT NULL,
	"headline" text NOT NULL,
	"intro" text NOT NULL,
	"consent" text NOT NULL,
	"minutes" integer NOT NULL,
	"published" boolean DEFAULT false NOT NULL,
	"starts_at" timestamp with time zone,
	"ends_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "surveys_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "survey_sections" DROP CONSTRAINT "survey_sections_letter_unique";--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "password_hash" DROP NOT NULL;--> statement-breakpoint
-- The questionnaire so far belongs to the first survey, which stays open as it was.
INSERT INTO "surveys" ("id", "slug", "name", "edition", "headline", "intro", "consent", "minutes", "published")
SELECT '00000000-0000-4000-8000-000000000000', 'graduate-employment-2026-27', 'Graduate Employment Survey', '2026/27', 'Your experience shapes how Sierra Leone''s universities are ranked', 'Tell us what happens to graduates after campus.', 'Taking part is voluntary and you may skip any question you prefer not to answer. Answers from respondents, meaning graduates and citizens, will be reported only in coded form and the principle of anonymity will be applied. Answers from institutions and organisations will be used to calculate ranking indicators, and some figures may be checked against supporting records. CAER-SL will use the information for the National Graduate Employment Survey and National University Ranking and related research only.', 20, true
WHERE EXISTS (SELECT 1 FROM "survey_sections");--> statement-breakpoint
ALTER TABLE "survey_sections" ADD COLUMN "survey_id" uuid;--> statement-breakpoint
UPDATE "survey_sections" SET "survey_id" = '00000000-0000-4000-8000-000000000000';--> statement-breakpoint
ALTER TABLE "survey_sections" ALTER COLUMN "survey_id" SET NOT NULL;--> statement-breakpoint
-- Everyone who can sign in today is an admin. New accounts get the smaller role unless told otherwise.
ALTER TABLE "users" ADD COLUMN "role" text DEFAULT 'admin' NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'reviewer';--> statement-breakpoint
ALTER TABLE "survey_reviewers" ADD CONSTRAINT "survey_reviewers_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "survey_reviewers" ADD CONSTRAINT "survey_reviewers_survey_id_surveys_id_fk" FOREIGN KEY ("survey_id") REFERENCES "public"."surveys"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "survey_reviewers_survey_idx" ON "survey_reviewers" USING btree ("survey_id");--> statement-breakpoint
ALTER TABLE "survey_sections" ADD CONSTRAINT "survey_sections_survey_id_surveys_id_fk" FOREIGN KEY ("survey_id") REFERENCES "public"."surveys"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "survey_sections_survey_letter_unique" ON "survey_sections" USING btree ("survey_id","letter");--> statement-breakpoint
-- Keep the new tables away from Supabase's public REST API (see 0001).
ALTER TABLE "surveys" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "survey_reviewers" ENABLE ROW LEVEL SECURITY;
