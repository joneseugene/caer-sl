import "server-only";
import { count, eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db/client";
import { isUuid } from "@/lib/validation";
import type { Survey } from "../questionnaire";
import { roleKeys } from "../questionnaire/summary";
import { seedSurvey } from "../seed/survey";
import { MemorySubmissionRepository } from "./submission-repository.memory";
import { PostgresSubmissionRepository } from "./submission-repository.postgres";
import type { SubmissionRepository } from "./submission-repository.types";

export * from "./submission-repository.types";

/**
 * One survey's responses: Postgres when DATABASE_URL is set, otherwise memory.
 * Nothing it returns or counts comes from another survey.
 */
export function getSubmissionRepository(survey: Survey): SubmissionRepository {
  const keys = { sections: survey.map((s) => s.slug), region: roleKeys(survey, "region"), name: roleKeys(survey, "name") };
  const db = getDb();
  return db ? new PostgresSubmissionRepository(db, keys) : new MemorySubmissionRepository(keys);
}

/** Which survey a response belongs to, or null when there is no such response. */
export async function findSurveyOfSubmission(id: string): Promise<string | null> {
  const db = getDb();
  if (!db) return seedSurvey.id;
  if (!isUuid(id)) return null;
  const { submissions, surveySections } = schema;
  const [row] = await db
    .select({ surveyId: surveySections.surveyId })
    .from(submissions)
    .innerJoin(surveySections, eq(surveySections.slug, submissions.section))
    .where(eq(submissions.id, id));
  return row?.surveyId ?? null;
}

/** How many responses each survey has, by survey id. Surveys without any are left out. */
export async function countResponsesBySurvey(): Promise<Partial<Record<string, number>>> {
  const db = getDb();
  if (!db) return {};
  const { submissions, surveySections } = schema;
  const rows = await db
    .select({ id: surveySections.surveyId, n: count() })
    .from(submissions)
    .innerJoin(surveySections, eq(surveySections.slug, submissions.section))
    .groupBy(surveySections.surveyId);
  return Object.fromEntries(rows.map((r) => [r.id, Number(r.n)]));
}
