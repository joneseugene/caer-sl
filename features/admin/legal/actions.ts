"use server";

import { isLegalKind, type LegalKind } from "@/features/legal/documents";
import { RuleError } from "../questionnaire/server/change-section";
import { run } from "../server/run-change";
import * as documents from "./server/documents";

/** Arguments come from the browser, so they can be anything. */
function checkKind(kind: unknown): LegalKind {
  if (!isLegalKind(kind)) throw new RuleError("This document doesn't exist.");
  return kind;
}

export async function saveLegalDraftAction(kind: LegalKind, content: unknown, revision: string) {
  return run(async () => documents.saveDraft(checkKind(kind), content, String(revision)));
}

export async function publishLegalAction(kind: LegalKind, revision: string) {
  return run(async (admin) => documents.publishDraft(checkKind(kind), String(revision), admin.id));
}

export async function discardLegalDraftAction(kind: LegalKind, revision: string) {
  return run(async () => documents.discardDraft(checkKind(kind), String(revision)));
}
