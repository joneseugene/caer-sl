"use server";

import { updateTag } from "next/cache";
import { TESTIMONIALS_TAG } from "@/features/testimonials/server/testimonials";
import { readForm, toFieldErrors } from "@/lib/form";
import { RuleError } from "../questionnaire/server/change-section";
import { readPhotoChange } from "../shared/photo";
import { checkId, run } from "../server/run-change";
import * as testimonials from "./server/testimonials";
import { testimonialFields, testimonialSchema } from "./testimonial-schema";

/**
 * Adds a testimonial when `id` is null; otherwise saves it. The form has
 * the fields in testimonialFields, maybe a "photo" file, and "removePhoto".
 */
export async function saveTestimonialAction(id: string | null, form: FormData) {
  return run(async () => {
    const parsed = testimonialSchema.safeParse(readForm(form, testimonialFields));
    const photo = await readPhotoChange(form);
    if (!parsed.success || photo.problem) {
      throw new RuleError("Check the marked fields.", { photo: photo.problem, ...(!parsed.success && toFieldErrors(parsed.error)) });
    }
    if (id) await testimonials.updateTestimonial(checkId(id), parsed.data, photo.change);
    else await testimonials.createTestimonial({ ...parsed.data, active: true }, photo.change);
    updateTag(TESTIMONIALS_TAG);
  });
}

export async function setTestimonialActiveAction(id: string, active: boolean) {
  return run(async () => {
    await testimonials.updateTestimonial(checkId(id), { active: active === true });
    updateTag(TESTIMONIALS_TAG);
  });
}

export async function deleteTestimonialAction(id: string) {
  return run(async () => {
    await testimonials.deleteTestimonial(checkId(id));
    updateTag(TESTIMONIALS_TAG);
  });
}
