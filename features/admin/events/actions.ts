"use server";

import { updateTag } from "next/cache";
import { EVENTS_TAG } from "@/features/events/server/events";
import { readForm, toFieldErrors } from "@/lib/form";
import { cleanRichText, type RichNode } from "@/lib/rich-text";
import { checkLogo } from "../partners/partner-schema";
import { readLogoType } from "../partners/server/partners";
import { RuleError } from "../questionnaire/server/change-section";
import { checkId, run } from "../server/run-change";
import { eventFields, eventSchema } from "./event-schema";
import * as events from "./server/events";

/** About 50 pages of text. */
const MAX_DETAILS_CHARS = 300_000;
const emptyDoc: RichNode = { type: "doc", content: [] };

async function readImage(file: FormDataEntryValue | null): Promise<events.EventImage | { problem: string } | null> {
  if (!(file instanceof File) || file.size === 0) return null;
  const problem = checkLogo(file);
  if (problem) return { problem };
  const image = Buffer.from(await file.arrayBuffer());
  const imageType = readLogoType(image);
  return imageType ? { image, imageType } : { problem: "This file isn't a PNG, JPG or WebP picture." };
}

function readDetails(value: FormDataEntryValue | null): RichNode | { problem: string } {
  if (typeof value !== "string" || !value) return emptyDoc;
  if (value.length > MAX_DETAILS_CHARS) return { problem: "The full story is too long. Shorten it, or link to a document instead." };
  try {
    return cleanRichText(JSON.parse(value)) ?? emptyDoc;
  } catch {
    return emptyDoc;
  }
}

/**
 * Adds an event when `id` is null; otherwise saves it. Returns the event's id.
 * The form has the fields in eventFields, "details" (the editor's JSON),
 * "active", maybe an "image" file, and "removeImage".
 */
export async function saveEventAction(id: string | null, form: FormData) {
  return run(async () => {
    const parsed = eventSchema.safeParse(readForm(form, eventFields));
    const details = readDetails(form.get("details"));
    const file = await readImage(form.get("image"));
    const image = file && "image" in file ? file : null;
    const imageProblem = file && "problem" in file ? file.problem : undefined;
    const detailsProblem = "problem" in details ? details.problem : undefined;
    if (!parsed.success || imageProblem || detailsProblem) {
      throw new RuleError(detailsProblem ?? "Check the marked fields.", {
        image: imageProblem,
        ...(!parsed.success && toFieldErrors(parsed.error)),
      });
    }
    const event = { ...parsed.data, details: details as RichNode, active: form.get("active") === "true" };
    let savedId: string;
    if (id) {
      savedId = checkId(id);
      const removeImage = form.get("removeImage") === "true";
      await events.updateEvent(savedId, { ...event, ...(image ?? (removeImage && { image: null, imageType: null })) });
    } else {
      savedId = await events.createEvent(event, image);
    }
    updateTag(EVENTS_TAG);
    return savedId;
  });
}

export async function setEventActiveAction(id: string, active: boolean) {
  return run(async () => {
    await events.updateEvent(checkId(id), { active: active === true });
    updateTag(EVENTS_TAG);
  });
}

export async function deleteEventAction(id: string) {
  return run(async () => {
    await events.deleteEvent(checkId(id));
    updateTag(EVENTS_TAG);
  });
}
