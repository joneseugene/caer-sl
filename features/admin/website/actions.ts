"use server";

import { updateTag } from "next/cache";
import type { SectionKey } from "@/features/site-content/defaults";
import { checkSection, isSectionKey } from "@/features/site-content/sections";
import { SITE_CONTENT_TAG } from "@/features/site-content/server/site-content";
import { RuleError } from "../questionnaire/server/change-section";
import { run } from "../server/run-change";
import * as content from "./server/site-content";

/** Arguments come from the browser, so they can be anything. */
function checkKey(key: unknown): SectionKey {
  if (!isSectionKey(key)) throw new RuleError("This part of the website doesn't exist.");
  return key;
}

export async function saveWebsiteSectionAction(key: SectionKey, input: unknown) {
  return run(async (admin) => {
    const checked = checkSection(checkKey(key), input);
    if (!checked.ok) throw new RuleError("Check the marked fields.", checked.errors);
    await content.saveSection(key, checked.content, admin.id);
    updateTag(SITE_CONTENT_TAG);
  });
}

export async function resetWebsiteSectionAction(key: SectionKey) {
  return run(async () => {
    await content.resetSection(checkKey(key));
    updateTag(SITE_CONTENT_TAG);
  });
}
