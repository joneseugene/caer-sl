import "server-only";
import { randomUUID } from "node:crypto";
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

export interface SubmissionRepository {
  hasSubmitted(emailHash: string, section: SectionSlug): Promise<boolean>;
  create(input: Omit<Submission, "id" | "submittedAt">): Promise<Submission>;
  listRecent(limit: number): Promise<Submission[]>;
  countBySection(): Promise<Partial<Record<SectionSlug, number>>>;
}

/** In-memory version. Replace with a database version when one is chosen. */
class MemorySubmissionRepository implements SubmissionRepository {
  private rows = memoryStore<Submission[]>("submissions", () => []);

  async hasSubmitted(emailHash: string, section: SectionSlug) {
    return this.rows.some((r) => r.emailHash === emailHash && r.section === section);
  }

  async create(input: Omit<Submission, "id" | "submittedAt">) {
    const row: Submission = { ...input, id: randomUUID(), submittedAt: new Date() };
    this.rows.push(row);
    return row;
  }

  async listRecent(limit: number) {
    return [...this.rows].sort((a, b) => +b.submittedAt - +a.submittedAt).slice(0, limit);
  }

  async countBySection() {
    const counts: Partial<Record<SectionSlug, number>> = {};
    for (const r of this.rows) counts[r.section] = (counts[r.section] ?? 0) + 1;
    return counts;
  }
}

export const submissionRepository: SubmissionRepository = new MemorySubmissionRepository();
