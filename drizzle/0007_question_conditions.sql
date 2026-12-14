-- Ask some questions only when an earlier answer makes them relevant, in every copy of the questionnaire.
-- Questions an admin has already given a condition, or moved before the deciding question, are left alone.
WITH "wanted" ("child", "parent", "answers") AS (
	SELECT child, 'C12', ARRAY[
		'Employed full time by an employer',
		'Employed part time by an employer',
		'Self employed or running my own business',
		'Internship, trainee or volunteer position'
	] FROM unnest(ARRAY['C13', 'C14', 'C15', 'C16', 'C17', 'C18', 'C19', 'C20', 'C21', 'C22']) AS child
	UNION ALL
	SELECT child, 'C12', ARRAY['Unemployed and looking for work', 'Not working and not looking for work']
	FROM unnest(ARRAY['C23', 'C24', 'C25']) AS child
	UNION ALL
	SELECT 'C28_reason', 'C28', ARRAY['Yes', 'No', 'Not sure']
	UNION ALL
	SELECT child, 'A13', ARRAY['Formal tracer study'] FROM unnest(ARRAY['A14_year', 'A14_rate']) AS child
), "ready" AS (
	SELECT q."key", p."key" AS "parent", (
		SELECT array_agg(o."value" ORDER BY o."position") FROM "survey_options" o
		WHERE o."question_key" = p."key" AND o."active" AND o."value" = ANY (w."answers")
	) AS "answers"
	FROM "wanted" w
	JOIN "survey_questions" q ON regexp_replace(q."key", '_v\d+$', '') = w."child"
	JOIN "survey_questions" p ON p."key" = w."parent" || coalesce(substring(q."key" FROM '_v\d+$'), '')
	JOIN "survey_parts" qp ON qp."id" = q."part_id"
	JOIN "survey_parts" pp ON pp."id" = p."part_id" AND pp."section_slug" = qp."section_slug"
	WHERE q."show_if_question" IS NULL AND p."active" AND p."type" IN ('single', 'multi')
		AND (pp."position", p."position") < (qp."position", q."position")
)
UPDATE "survey_questions" q
SET "show_if_question" = r."parent", "show_if_values" = r."answers", "updated_at" = now()
FROM "ready" r
WHERE q."key" = r."key" AND r."answers" IS NOT NULL;--> statement-breakpoint
-- These options only made sense while everyone saw both groups of questions. Past answers keep them.
UPDATE "survey_options" o
SET "active" = false
FROM "survey_questions" q
WHERE q."key" = o."question_key" AND q."show_if_question" ~ '^C12(_v\d+)?$'
	AND (regexp_replace(q."key", '_v\d+$', ''), o."value") IN (
		('C13', 'I have not yet found work'),
		('C24', 'Not applicable, I am working')
	)
	AND NOT EXISTS (
		SELECT 1 FROM "survey_questions" d WHERE d."show_if_question" = q."key" AND o."value" = ANY (d."show_if_values")
	);--> statement-breakpoint
UPDATE "survey_questions"
SET "help" = NULL
WHERE "help" = 'Leave blank if no study has been done.' AND "show_if_question" ~ '^A13(_v\d+)?$';--> statement-breakpoint
-- Another table where each row is a university (see 0006).
UPDATE "survey_questions"
SET "config" = jsonb_set("config", '{columns}', (
	SELECT jsonb_agg(CASE WHEN col ->> 'id' = 'row' THEN jsonb_set(col, '{type}', '"university"') ELSE col END ORDER BY place)
	FROM jsonb_array_elements("config" -> 'columns') WITH ORDINALITY AS c(col, place)
))
WHERE "type" = 'table' AND ("config" ->> 'openRows')::boolean AND regexp_replace("key", '_v\d+$', '') = 'F11';
