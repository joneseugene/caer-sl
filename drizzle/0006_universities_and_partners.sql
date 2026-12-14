CREATE TABLE "partners" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"url" text,
	"logo" "bytea" NOT NULL,
	"logo_type" text NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "universities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"value" text NOT NULL,
	"name" text NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "universities_value_unique" UNIQUE("value")
);
--> statement-breakpoint
CREATE UNIQUE INDEX "universities_name_unique" ON "universities" USING btree (lower("name"));--> statement-breakpoint
-- A starting list. Admins can correct, hide and add to it.
INSERT INTO "universities" ("value", "name")
SELECT name, name FROM unnest(ARRAY[
	'Eastern Technical University of Sierra Leone',
	'Ernest Bai Koroma University of Science and Technology',
	'Limkokwing University of Creative Technology, Sierra Leone',
	'Milton Margai Technical University',
	'Njala University',
	'University of Makeni',
	'University of Sierra Leone'
]) AS name;--> statement-breakpoint
-- The questions that ask for one university now offer the list, in every copy of the questionnaire.
-- Answers already typed stay as they are and remain readable.
UPDATE "survey_questions"
SET "type" = 'single', "config" = '{"list": "universities", "other": true}'
WHERE "type" = 'text' AND regexp_replace("key", '_v\d+$', '') IN ('A1', 'B22_name', 'C5', 'D17_name');--> statement-breakpoint
-- The same for the tables where each row is a university.
UPDATE "survey_questions"
SET "config" = jsonb_set("config", '{columns}', (
	SELECT jsonb_agg(CASE WHEN col ->> 'id' = 'row' THEN jsonb_set(col, '{type}', '"university"') ELSE col END ORDER BY place)
	FROM jsonb_array_elements("config" -> 'columns') WITH ORDINALITY AS c(col, place)
))
WHERE "type" = 'table' AND ("config" ->> 'openRows')::boolean AND regexp_replace("key", '_v\d+$', '') IN ('B13', 'D14');--> statement-breakpoint
-- Keep the new tables away from Supabase's public REST API (see 0001).
ALTER TABLE "universities" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "partners" ENABLE ROW LEVEL SECURITY;
