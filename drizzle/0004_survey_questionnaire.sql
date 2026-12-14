CREATE TABLE "survey_options" (
	"question_key" text NOT NULL,
	"value" text NOT NULL,
	"label" text NOT NULL,
	"exclusive" boolean DEFAULT false NOT NULL,
	"position" integer NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "survey_options_question_key_value_pk" PRIMARY KEY("question_key","value")
);
--> statement-breakpoint
CREATE TABLE "survey_parts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"section_slug" text NOT NULL,
	"title" text NOT NULL,
	"position" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "survey_questions" (
	"key" text PRIMARY KEY NOT NULL,
	"part_id" uuid NOT NULL,
	"number" text NOT NULL,
	"type" text NOT NULL,
	"label" text NOT NULL,
	"help" text,
	"config" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"role" text,
	"show_if_question" text,
	"show_if_values" text[],
	"position" integer NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "survey_sections" (
	"slug" text PRIMARY KEY NOT NULL,
	"letter" text NOT NULL,
	"title" text NOT NULL,
	"icon" text NOT NULL,
	"choice" text NOT NULL,
	"examples" text NOT NULL,
	"greeting" text NOT NULL,
	"why" text NOT NULL,
	"have_ready" text NOT NULL,
	"privacy" text NOT NULL,
	"position" integer NOT NULL,
	"active" boolean DEFAULT false NOT NULL,
	CONSTRAINT "survey_sections_letter_unique" UNIQUE("letter")
);
--> statement-breakpoint
ALTER TABLE "survey_options" ADD CONSTRAINT "survey_options_question_key_survey_questions_key_fk" FOREIGN KEY ("question_key") REFERENCES "public"."survey_questions"("key") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "survey_parts" ADD CONSTRAINT "survey_parts_section_slug_survey_sections_slug_fk" FOREIGN KEY ("section_slug") REFERENCES "public"."survey_sections"("slug") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "survey_questions" ADD CONSTRAINT "survey_questions_part_id_survey_parts_id_fk" FOREIGN KEY ("part_id") REFERENCES "public"."survey_parts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "survey_questions" ADD CONSTRAINT "survey_questions_show_if_question_survey_questions_key_fk" FOREIGN KEY ("show_if_question") REFERENCES "public"."survey_questions"("key") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "survey_parts_section_idx" ON "survey_parts" USING btree ("section_slug");--> statement-breakpoint
CREATE INDEX "survey_questions_part_idx" ON "survey_questions" USING btree ("part_id");--> statement-breakpoint
CREATE INDEX "survey_questions_show_if_idx" ON "survey_questions" USING btree ("show_if_question");--> statement-breakpoint
-- Keep the questionnaire away from Supabase's public REST API (see 0001).
ALTER TABLE "survey_sections" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "survey_parts" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "survey_questions" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "survey_options" ENABLE ROW LEVEL SECURITY;
