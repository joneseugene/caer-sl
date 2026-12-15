import "server-only";
import { checkLogo } from "../partners/partner-schema";
import { readLogoType } from "../partners/server/partners";

export type Photo = { photo: Buffer; photoType: string };
/** What a save does with the photo: a new one, take it away, or leave it be (undefined). */
export type PhotoChange = Photo | { photo: null; photoType: null } | undefined;

/** A photo sent with a form, checked by its bytes. Null when none was chosen. */
export async function readPhoto(file: FormDataEntryValue | null): Promise<Photo | { problem: string } | null> {
  if (!(file instanceof File) || file.size === 0) return null;
  const problem = checkLogo(file);
  if (problem) return { problem };
  const photo = Buffer.from(await file.arrayBuffer());
  const photoType = readLogoType(photo);
  return photoType ? { photo, photoType } : { problem: "This file isn't a PNG, JPG or WebP picture." };
}

/** Reads "photo" and "removePhoto" from a form. */
export async function readPhotoChange(form: FormData): Promise<{ change: PhotoChange; problem?: string }> {
  const file = await readPhoto(form.get("photo"));
  if (file && "problem" in file) return { change: undefined, problem: file.problem };
  if (file) return { change: file };
  return { change: form.get("removePhoto") === "true" ? { photo: null, photoType: null } : undefined };
}
