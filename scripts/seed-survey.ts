/**
 * Puts the original survey and its questionnaire (features/survey/seed) in the database.
 *
 *   npm run db:seed:survey
 *
 * Safe to run again: a section that is already there is left exactly as it is,
 * with any changes made in the admin area. Uses DIRECT_URL or DATABASE_URL.
 */
import { loadEnvConfig } from "@next/env";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { seedRows } from "../features/survey/seed/rows";
import { seedSurvey } from "../features/survey/seed/survey";
import { surveyOptions, surveyParts, surveyQuestions, surveys, surveySections } from "../lib/db/schema";

loadEnvConfig(process.cwd());

async function main() {
  const url = process.env.DIRECT_URL || process.env.DATABASE_URL;
  if (!url) throw new Error("Set DIRECT_URL or DATABASE_URL in .env.local first.");

  const client = postgres(url, { prepare: false, max: 1 });
  try {
    const rows = seedRows();
    await drizzle(client).transaction(async (tx) => {
      await tx.insert(surveys).values(seedSurvey).onConflictDoNothing();
      const existing = new Set((await tx.select({ slug: surveySections.slug }).from(surveySections)).map((s) => s.slug));
      for (const section of rows.sections) {
        if (existing.has(section.slug)) {
          console.log(`- ${section.letter}. ${section.title}: already there, left as it is`);
          continue;
        }
        const parts = rows.parts.filter((p) => p.sectionSlug === section.slug);
        const questions = rows.questions.filter((q) => parts.some((p) => p.id === q.partId));
        const options = rows.options.filter((o) => questions.some((q) => q.key === o.questionKey));
        await tx.insert(surveySections).values(section);
        await tx.insert(surveyParts).values(parts);
        await tx.insert(surveyQuestions).values(questions);
        await tx.insert(surveyOptions).values(options);
        console.log(`✓ ${section.letter}. ${section.title}: ${questions.length} questions, ${options.length} options`);
      }
    });
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(`✗ ${error instanceof Error ? error.message : error}`);
  if (error?.cause) console.error(`  ${error.cause.message}`);
  process.exit(1);
});
