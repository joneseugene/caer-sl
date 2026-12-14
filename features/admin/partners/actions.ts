"use server";

import { readForm, toFieldErrors } from "@/lib/form";
import { RuleError } from "../questionnaire/server/change-section";
import { checkId, run } from "../server/run-change";
import { checkLogo, partnerSchema } from "./partner-schema";
import * as partners from "./server/partners";

async function readLogo(file: FormDataEntryValue | null): Promise<partners.Logo | { problem: string } | null> {
  if (!(file instanceof File) || file.size === 0) return null;
  const problem = checkLogo(file);
  if (problem) return { problem };
  const logo = Buffer.from(await file.arrayBuffer());
  const logoType = partners.readLogoType(logo);
  return logoType ? { logo, logoType } : { problem: "This file isn't a PNG, JPG or WebP picture." };
}

/** Adds a partner when `id` is null; otherwise saves its details. The form has "name", "url" and maybe a "logo" file. */
export async function savePartnerAction(id: string | null, form: FormData) {
  return run(async () => {
    const parsed = partnerSchema.safeParse(readForm(form, ["name", "url"]));
    const file = await readLogo(form.get("logo"));
    const logo = file && "logo" in file ? file : null;
    const logoProblem = file && "problem" in file ? file.problem : !id && !logo ? "Choose the partner's logo." : undefined;
    if (!parsed.success || logoProblem) {
      throw new RuleError("Check the marked fields.", {
        logo: logoProblem,
        ...(!parsed.success && toFieldErrors(parsed.error)),
      });
    }
    if (id) await partners.updatePartner(checkId(id), { ...parsed.data, ...logo });
    else if (logo) await partners.createPartner(parsed.data, logo);
  });
}

export async function setPartnerActiveAction(id: string, active: boolean) {
  return run(async () => partners.updatePartner(checkId(id), { active: active === true }));
}

export async function deletePartnerAction(id: string) {
  return run(async () => partners.deletePartner(checkId(id)));
}
