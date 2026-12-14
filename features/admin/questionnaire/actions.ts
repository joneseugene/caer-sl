"use server";

import { refresh } from "next/cache";
import { requireAdmin } from "@/features/auth/server";
import { toFieldErrors } from "@/lib/form";
import { checkDraft } from "./draft";
import { partTitleSchema, sectionSchema } from "./section-schema";
import { RuleError } from "./server/change-section";
import * as questions from "./server/questions";
import * as sections from "./server/sections";

export type ActionResult<T = undefined> =
  | { ok: true; data: T }
  /** `errors` holds a message per form field. */
  | { ok: false; message: string; errors?: Partial<Record<string, string>> };

/** Runs a change for a signed-in admin, and shows the new questionnaire when it worked. */
async function run<T>(change: () => Promise<T>): Promise<ActionResult<T>> {
  await requireAdmin();
  try {
    const data = await change();
    refresh();
    return { ok: true, data };
  } catch (error) {
    if (error instanceof RuleError) return { ok: false, message: error.message, errors: error.errors };
    throw error;
  }
}

const step = (direction: "up" | "down") => (direction === "up" ? -1 : 1);

export async function saveSectionAction(slug: string | null, input: Record<string, string>): Promise<ActionResult<string>> {
  return run(async () => {
    const parsed = sectionSchema.safeParse(input);
    if (!parsed.success) throw new RuleError("Check the marked fields.", toFieldErrors(parsed.error));
    if (!slug) return sections.createSection(parsed.data);
    await sections.updateSection(slug, parsed.data);
    return slug;
  });
}

export async function setSectionActiveAction(slug: string, active: boolean) {
  return run(() => sections.setSectionActive(slug, active === true));
}

export async function moveSectionAction(slug: string, direction: "up" | "down") {
  return run(() => sections.moveSection(slug, step(direction)));
}

export async function deleteSectionAction(slug: string) {
  return run(() => sections.deleteSection(slug));
}

export async function savePartAction(slug: string, partId: string | null, title: string) {
  return run(async () => {
    const parsed = partTitleSchema.safeParse(title);
    if (!parsed.success) throw new RuleError(parsed.error.issues[0].message);
    await sections.savePart(slug, partId, parsed.data);
  });
}

export async function movePartAction(slug: string, partId: string, direction: "up" | "down") {
  return run(() => sections.movePart(slug, partId, step(direction)));
}

export async function deletePartAction(slug: string, partId: string) {
  return run(() => sections.deletePart(slug, partId));
}

/** Creates a question when `key` is null. Returns its key. */
export async function saveQuestionAction(slug: string, key: string | null, input: unknown): Promise<ActionResult<string>> {
  return run(async () => {
    const { draft, errors } = checkDraft(input);
    if (errors) throw new RuleError("Check the marked fields.", errors);
    return questions.saveQuestion(slug, key, draft);
  });
}

export async function setQuestionActiveAction(slug: string, key: string, active: boolean) {
  return run(() => questions.setQuestionActive(slug, key, active === true));
}

export async function moveQuestionAction(slug: string, key: string, direction: "up" | "down") {
  return run(() => questions.moveQuestion(slug, key, step(direction)));
}

export async function deleteQuestionAction(slug: string, key: string) {
  return run(() => questions.deleteQuestion(slug, key));
}
