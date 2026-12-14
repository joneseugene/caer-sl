import "server-only";
import { and, count, eq, inArray, sql } from "drizzle-orm";
import { schema } from "@/lib/db/client";
import {
  allQuestions,
  OTHER,
  type Question,
  type SurveyPart,
  type SurveySection,
  type TableColumn,
} from "@/features/survey/questionnaire";
import { dependentsOf } from "@/features/survey/questionnaire/rules";
import { buildCondition, buildConfig, usesOptions, type QuestionDraft } from "../draft";
import { changeSection, RuleError, type Transaction } from "./change-section";
import { requirePart } from "./sections";

const { submissions, surveyOptions: options, surveyQuestions: questions } = schema;

async function countAnswers(tx: Transaction, key: string): Promise<number> {
  const [row] = await tx.select({ n: count() }).from(submissions).where(sql`jsonb_exists(${submissions.answers}, ${key})`);
  return Number(row.n);
}

function requireQuestion(section: SurveySection, key: string): Question {
  const question = allQuestions(section).find((q) => q.id === key);
  if (!question) throw new RuleError("This question no longer exists.");
  return question;
}

/** A permanent answer key from the question's number: "A33", then "A33_2"… */
async function newKey(tx: Transaction, number: string): Promise<string> {
  const base = number.replace(/[^A-Za-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "Q";
  const taken = new Set((await tx.select({ key: questions.key }).from(questions)).map((q) => q.key));
  let key = base;
  // Keys ending in "_other" hold "please specify" text.
  for (let n = 2; taken.has(key) || key.endsWith("_other") || (await countAnswers(tx, key)) > 0; n++) key = `${base}_${n}`;
  return key;
}

/** Creates a question, or updates one when `key` is given. Returns its key. */
export async function saveQuestion(slug: string, key: string | null, draft: QuestionDraft): Promise<string> {
  return changeSection(slug, async (tx, section) => {
    const existing = key ? requireQuestion(section, key) : null;
    const answers = existing ? await countAnswers(tx, existing.id) : 0;
    const config = buildConfig(draft);

    if (existing && answers > 0) {
      if (existing.type !== draft.type) {
        throw new RuleError("Check the marked fields.", {
          type: "People have answered this question, so its type can't change. Deactivate it and add a new one.",
        });
      }
      if (existing.type === "single" && Boolean(existing.list) !== draft.settings.universities) {
        throw new RuleError("Check the marked fields.", {
          "settings.universities": "People have answered this question, so this can't change. Deactivate it and add a new one.",
        });
      }
      if (existing.type === "table") {
        if (Boolean(existing.openRows) !== draft.settings.openRows) {
          throw new RuleError("Check the marked fields.", {
            "settings.openRows": "People have answered this table, so this can't change. Deactivate it and add a new one.",
          });
        }
        config.columns = keepAnsweredColumns(config.columns as TableColumn[], existing.columns);
      }
    }

    const values = {
      partId: requirePart(section, draft.partId).id,
      number: draft.number,
      type: draft.type,
      label: draft.label,
      help: draft.help || null,
      config,
      role: draft.role || null,
      ...buildCondition(draft),
      required: draft.required,
      active: draft.active,
      updatedAt: new Date(),
    };
    if (draft.showIfQuestion) requireQuestion(section, draft.showIfQuestion);

    const savedKey = existing?.id ?? (await newKey(tx, draft.number));
    if (existing) await tx.update(questions).set(values).where(eq(questions.key, savedKey));
    else await tx.insert(questions).values({ ...values, key: savedKey, position: 0 });

    await saveOptions(tx, savedKey, usesOptions(draft) ? draft.options : [], answers > 0);
    await place(tx, requirePart(section, draft.partId), savedKey, draft.after);
    return savedKey;
  });
}

/** Columns that hold answers are retired rather than lost. */
function keepAnsweredColumns(next: TableColumn[], before: readonly TableColumn[]): TableColumn[] {
  const gone = before.filter((c) => c.id !== "row" && !next.some((n) => n.id === c.id));
  return [...next, ...gone.map((c) => ({ ...c, options: undefined, retired: true }))];
}

/**
 * Matches the options in the form to the saved ones by their permanent value.
 * When people have answered, options left out are retired instead of deleted.
 */
async function saveOptions(tx: Transaction, key: string, drafts: QuestionDraft["options"], answered: boolean) {
  const saved = await tx.select().from(options).where(eq(options.questionKey, key));
  const free = new Set(saved.map((o) => o.value));
  const used = new Set([...free, OTHER]);

  const rows = drafts.map((o) => ({ ...o, value: free.delete(o.value) ? o.value : "" }));
  for (const row of rows) {
    if (row.value) continue;
    // Adding back an option that was removed brings back the same one.
    const same = saved.find((o) => free.has(o.value) && o.label.toLowerCase() === row.label.toLowerCase());
    if (same) {
      free.delete(same.value);
      row.value = same.value;
      continue;
    }
    row.value = row.label;
    for (let n = 2; used.has(row.value); n++) row.value = `${row.label} (${n})`;
    used.add(row.value);
  }

  if (free.size) {
    const left = and(eq(options.questionKey, key), inArray(options.value, [...free]));
    if (answered) await tx.update(options).set({ active: false, position: rows.length }).where(left);
    else await tx.delete(options).where(left);
  }
  if (rows.length) {
    await tx
      .insert(options)
      .values(rows.map((o, position) => ({ ...o, questionKey: key, position })))
      .onConflictDoUpdate({
        target: [options.questionKey, options.value],
        set: {
          label: sql`excluded.label`,
          exclusive: sql`excluded.exclusive`,
          active: sql`excluded.active`,
          position: sql`excluded.position`,
        },
      });
  }
}

async function place(tx: Transaction, part: SurveyPart, key: string, after: string) {
  const keys = part.questions.map((q) => q.id).filter((id) => id !== key);
  const index = after ? keys.indexOf(after) : -1;
  // If the question it should follow has gone, put it last.
  keys.splice(after && index < 0 ? keys.length : index + 1, 0, key);
  await saveOrder(tx, keys);
}

async function saveOrder(tx: Transaction, keys: string[]) {
  if (!keys.length) return;
  const cases = sql.join(keys.map((k, i) => sql`when ${k} then ${sql.raw(String(i))}`), sql` `);
  await tx.update(questions).set({ position: sql`case ${questions.key} ${cases} end` }).where(inArray(questions.key, keys));
}

export async function setQuestionActive(slug: string, key: string, active: boolean) {
  await changeSection(slug, async (tx, section) => {
    requireQuestion(section, key);
    await tx.update(questions).set({ active, updatedAt: new Date() }).where(eq(questions.key, key));
  });
}

export async function setQuestionRequired(slug: string, key: string, required: boolean) {
  await changeSection(slug, async (tx, section) => {
    requireQuestion(section, key);
    await tx.update(questions).set({ required, updatedAt: new Date() }).where(eq(questions.key, key));
  });
}

export async function deleteQuestion(slug: string, key: string) {
  await changeSection(slug, async (tx, section) => {
    const question = requireQuestion(section, key);
    const followUps = dependentsOf(section, key);
    if (followUps.length) {
      throw new RuleError(
        `${followUps.map((q) => `“${q.label}”`).join(" and ")} depends on ${question.number}. Delete it or change its condition first.`,
      );
    }
    const answers = await countAnswers(tx, key);
    if (answers > 0) {
      throw new RuleError(`${question.number} has ${answers} answers, so it can't be deleted. Deactivate it instead; the answers stay readable.`);
    }
    await tx.delete(questions).where(eq(questions.key, key));
  });
}

/** Moves a question past its neighbour. Follow-ups travel with the question they belong to. */
export async function moveQuestion(slug: string, key: string, step: -1 | 1) {
  await changeSection(slug, async (tx, section) => {
    requireQuestion(section, key);
    const list = section.parts.find((p) => p.questions.some((q) => q.id === key))!.questions;
    const start = list.findIndex((q) => q.id === key);
    const end = blockEnd(section, list, start);
    const ids = list.map((q) => q.id);
    const block = ids.slice(start, end);
    if (step === 1) {
      if (end === ids.length) return;
      const nextEnd = blockEnd(section, list, end);
      await saveOrder(tx, [...ids.slice(0, start), ...ids.slice(end, nextEnd), ...block, ...ids.slice(nextEnd)]);
    } else {
      if (start === 0) return;
      const previous = blockStart(section, list, start);
      await saveOrder(tx, [...ids.slice(0, previous), ...block, ...ids.slice(previous, start), ...ids.slice(end)]);
    }
  });
}

/** Where a question's run of follow-ups ends. */
function blockEnd(section: SurveySection, list: readonly Question[], start: number): number {
  const family = new Set(dependentsOf(section, list[start].id).map((q) => q.id));
  let end = start + 1;
  while (end < list.length && family.has(list[end].id)) end++;
  return end;
}

/** Where the group just above `index` starts, without passing the question it belongs to. */
function blockStart(section: SurveySection, list: readonly Question[], index: number): number {
  const moving = list[index].id;
  for (let start = 0; start < index; start++) {
    const reaches = blockEnd(section, list, start) >= index;
    const isParent = dependentsOf(section, list[start].id).some((q) => q.id === moving);
    if (reaches && !isParent) return start;
  }
  return index - 1;
}
