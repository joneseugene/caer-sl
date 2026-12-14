ALTER TABLE "survey_questions" ADD COLUMN "show_if_test" text;--> statement-breakpoint
ALTER TABLE "survey_questions" ADD COLUMN "required" boolean DEFAULT false NOT NULL;--> statement-breakpoint
-- More questions asked only when an earlier answer makes them relevant, in every copy of the questionnaire.
-- As in 0007, a question an admin has already given a condition is left alone.
WITH "wanted" ("child", "parent", "test", "answers") AS (
	VALUES
		('A12_zero', 'A12_T1', 'anyZero', ARRAY[]::text[]),
		('A15_link', 'A15', NULL, ARRAY['Every year', 'Every two years', 'Less often than every two years']),
		('A20_list', 'A20_count', 'more', ARRAY['0']),
		('B13', 'B12', 'more', ARRAY['0']),
		('B20', 'B12', 'equal', ARRAY['0']),
		('D11', 'D10', 'more', ARRAY['0']),
		('D12_filled', 'D12_approved', 'more', ARRAY['0']),
		('D13', 'D12_filled', 'belowLimit', ARRAY[]::text[]),
		('D14', 'D10', 'more', ARRAY['0']),
		('E12_graduates', 'E7', NULL, ARRAY['Yes']),
		('E12_working', 'E12_graduates', 'more', ARRAY['0']),
		('F9_local', 'F9_graduates', 'more', ARRAY['0']),
		('F12', 'F9_graduates', 'more', ARRAY['0'])
), "ready" AS (
	SELECT q."key", p."key" AS "parent", w."test", CASE WHEN w."test" IS NOT NULL THEN w."answers" ELSE (
		SELECT array_agg(o."value" ORDER BY o."position") FROM "survey_options" o
		WHERE o."question_key" = p."key" AND o."active" AND o."value" = ANY (w."answers")
	) END AS "answers"
	FROM "wanted" w
	JOIN "survey_questions" q ON regexp_replace(q."key", '_v\d+$', '') = w."child"
	JOIN "survey_questions" p ON p."key" = w."parent" || coalesce(substring(q."key" FROM '_v\d+$'), '')
	JOIN "survey_parts" qp ON qp."id" = q."part_id"
	JOIN "survey_parts" pp ON pp."id" = p."part_id" AND pp."section_slug" = qp."section_slug"
	WHERE q."show_if_question" IS NULL AND p."active"
		AND (pp."position", p."position") < (qp."position", q."position")
		AND CASE coalesce(w."test", 'oneOf')
			WHEN 'oneOf' THEN p."type" IN ('single', 'multi')
			WHEN 'belowLimit' THEN p."type" = 'number' AND p."config" ? 'atMost'
			WHEN 'anyZero' THEN p."type" = 'table'
			ELSE p."type" IN ('number', 'table')
		END
)
UPDATE "survey_questions" q
SET "show_if_question" = r."parent", "show_if_test" = r."test", "show_if_values" = r."answers", "updated_at" = now()
FROM "ready" r
WHERE q."key" = r."key" AND r."answers" IS NOT NULL;--> statement-breakpoint
-- These options only made sense while everyone saw the question. Past answers keep them.
UPDATE "survey_options" o
SET "active" = false
FROM "survey_questions" q
WHERE q."key" = o."question_key"
	AND (regexp_replace(q."key", '_v\d+$', ''), q."show_if_test", o."value") IN (
		('B20', 'equal', 'Not applicable, we did hire graduates'),
		('D13', 'belowLimit', 'Not applicable')
	)
	AND NOT EXISTS (
		SELECT 1 FROM "survey_questions" d WHERE d."show_if_question" = q."key" AND o."value" = ANY (d."show_if_values")
	);--> statement-breakpoint
-- Contact details: a phone number or an email address, starting with the email the person began with.
UPDATE "survey_questions"
SET "config" = "config" || '{"inputType": "contact", "prefill": "email"}', "updated_at" = now()
WHERE "type" = 'text' AND regexp_replace("key", '_v\d+$', '') IN ('B26_contact', 'C30_contact')
	AND NOT "config" ?| ARRAY['inputType', 'multiline'];--> statement-breakpoint
-- Graduates who gave a telephone number in C1 aren't asked again in C30.
UPDATE "survey_questions" q
SET "config" = q."config" || jsonb_build_object('unlessAnswered', p."key")
FROM "survey_questions" p, "survey_parts" qp, "survey_parts" pp
WHERE regexp_replace(q."key", '_v\d+$', '') = 'C30_contact'
	AND p."key" = 'C1' || coalesce(substring(q."key" FROM '_v\d+$'), '')
	AND qp."id" = q."part_id" AND pp."id" = p."part_id" AND pp."section_slug" = qp."section_slug"
	AND (pp."position", p."position") < (qp."position", q."position");
