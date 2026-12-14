import "server-only";
import { getDb } from "@/lib/db/client";
import { roleKeys } from "../questionnaire/summary";
import { MemorySubmissionRepository } from "./submission-repository.memory";
import { PostgresSubmissionRepository } from "./submission-repository.postgres";
import type { SubmissionRepository } from "./submission-repository.types";
import { getSurvey } from "./survey";

export * from "./submission-repository.types";

/** The repository to use: Postgres when DATABASE_URL is set, otherwise memory. */
export async function getSubmissionRepository(): Promise<SubmissionRepository> {
  const survey = await getSurvey();
  const keys = { sections: survey.map((s) => s.slug), region: roleKeys(survey, "region"), name: roleKeys(survey, "name") };
  const db = getDb();
  return db ? new PostgresSubmissionRepository(db, keys) : new MemorySubmissionRepository(keys);
}
