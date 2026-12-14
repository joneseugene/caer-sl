import "server-only";
import { eq } from "drizzle-orm";
import { getDb, schema, type Database } from "@/lib/db/client";
import { findSection, type SurveySection } from "@/features/survey/questionnaire";
import { findProblem } from "@/features/survey/questionnaire/rules";
import { readSurvey } from "@/features/survey/server/survey";

/** A change that isn't allowed. The message is written for the admin. */
export class RuleError extends Error {
  constructor(
    message: string,
    /** Messages for single form fields, when the problem is in one. */
    readonly errors?: Partial<Record<string, string>>,
  ) {
    super(message);
  }
}

export type Transaction = Parameters<Parameters<Database["transaction"]>[0]>[0];

export function requireDb(): Database {
  const db = getDb();
  if (!db) throw new RuleError("Set DATABASE_URL to make changes.");
  return db;
}

/**
 * Makes one change to a section. Afterwards the whole section is checked, and
 * if the change would break it (a follow-up that can never be asked, say),
 * nothing is saved. Changes to the same section wait for each other.
 */
export async function changeSection<T>(
  slug: string,
  change: (tx: Transaction, section: SurveySection) => Promise<T>,
): Promise<T> {
  return requireDb().transaction(async (tx) => {
    const [row] = await tx.select({ surveyId: schema.surveySections.surveyId }).from(schema.surveySections).where(eq(schema.surveySections.slug, slug)).for("update");
    const before = row && findSection(await readSurvey(tx, row.surveyId), slug);
    if (!before) throw new RuleError("This section no longer exists.");
    const result = await change(tx, before);
    const after = findSection(await readSurvey(tx, row.surveyId), slug);
    const problem = after && findProblem(after);
    if (problem) throw new RuleError(problem);
    return result;
  });
}
