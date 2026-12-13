import "server-only";
import { randomUUID } from "node:crypto";
import { and, count, desc, eq } from "drizzle-orm";
import { getDb, isUniqueViolation, schema, type Database } from "@/lib/db/client";
import { memoryStore } from "@/lib/server/memory-store";
import type { SectionSlug } from "../data/sections";

export type Submission = {
  id: string;
  section: SectionSlug;
  /** Keyed hash of the respondent's email. The email itself is never stored. */
  emailHash: string;
  answers: Record<string, unknown>;
  submittedAt: Date;
};

export type NewSubmission = Omit<Submission, "id" | "submittedAt">;

/** Thrown when this email already submitted this section. */
export class DuplicateSubmissionError extends Error {
  constructor() {
    super("This email has already submitted this section.");
  }
}

export interface SubmissionRepository {
  hasSubmitted(emailHash: string, section: SectionSlug): Promise<boolean>;
  /** Throws DuplicateSubmissionError on a second submission. */
  create(input: NewSubmission): Promise<Submission>;
  findById(id: string): Promise<Submission | null>;
  listRecent(options: { limit: number; section?: SectionSlug }): Promise<Submission[]>;
  countBySection(): Promise<Partial<Record<SectionSlug, number>>>;
}

class PostgresSubmissionRepository implements SubmissionRepository {
  constructor(private db: Database) {}

  async hasSubmitted(emailHash: string, section: SectionSlug) {
    const rows = await this.db
      .select({ id: schema.submissions.id })
      .from(schema.submissions)
      .where(and(eq(schema.submissions.emailHash, emailHash), eq(schema.submissions.section, section)))
      .limit(1);
    return rows.length > 0;
  }

  async create(input: NewSubmission) {
    try {
      const [row] = await this.db.insert(schema.submissions).values(input).returning();
      return row as Submission;
    } catch (error) {
      if (isUniqueViolation(error)) throw new DuplicateSubmissionError();
      throw error;
    }
  }

  async findById(id: string) {
    if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
    const [row] = await this.db.select().from(schema.submissions).where(eq(schema.submissions.id, id)).limit(1);
    return (row as Submission | undefined) ?? null;
  }

  async listRecent({ limit, section }: { limit: number; section?: SectionSlug }) {
    const rows = await this.db
      .select()
      .from(schema.submissions)
      .where(section ? eq(schema.submissions.section, section) : undefined)
      .orderBy(desc(schema.submissions.submittedAt))
      .limit(limit);
    return rows as Submission[];
  }

  async countBySection() {
    const rows = await this.db
      .select({ section: schema.submissions.section, n: count() })
      .from(schema.submissions)
      .groupBy(schema.submissions.section);
    return Object.fromEntries(rows.map((r) => [r.section, Number(r.n)])) as Partial<Record<SectionSlug, number>>;
  }
}

/** Development fallback when DATABASE_URL isn't set. Lost on restart. */
class MemorySubmissionRepository implements SubmissionRepository {
  private rows = memoryStore<Submission[]>("submissions", () => []);

  async hasSubmitted(emailHash: string, section: SectionSlug) {
    return this.rows.some((r) => r.emailHash === emailHash && r.section === section);
  }

  async create(input: NewSubmission) {
    if (await this.hasSubmitted(input.emailHash, input.section)) throw new DuplicateSubmissionError();
    const row: Submission = { ...input, id: randomUUID(), submittedAt: new Date() };
    this.rows.push(row);
    return row;
  }

  async findById(id: string) {
    return this.rows.find((r) => r.id === id) ?? null;
  }

  async listRecent({ limit, section }: { limit: number; section?: SectionSlug }) {
    return this.rows
      .filter((r) => !section || r.section === section)
      .sort((a, b) => +b.submittedAt - +a.submittedAt)
      .slice(0, limit);
  }

  async countBySection() {
    const counts: Partial<Record<SectionSlug, number>> = {};
    for (const r of this.rows) counts[r.section] = (counts[r.section] ?? 0) + 1;
    return counts;
  }
}

function createRepository(): SubmissionRepository {
  const db = getDb();
  return db ? new PostgresSubmissionRepository(db) : new MemorySubmissionRepository();
}

/** The repository to use: Postgres when DATABASE_URL is set, otherwise memory. */
export function getSubmissionRepository(): SubmissionRepository {
  return memoryStore("submission-repository", createRepository);
}
