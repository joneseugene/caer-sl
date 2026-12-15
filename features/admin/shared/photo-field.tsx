"use client";

import { Button, PersonPhoto } from "@/components/ui";
import { LogoInput } from "../partners/logo-input";
import { personPhotoFit } from "./fit-picture";

export type PhotoValue = { file: File | null; remove: boolean };

type PhotoFieldProps = {
  name: string;
  /** The saved photo's address, or null for none. */
  saved: string | null;
  value: PhotoValue;
  error?: string;
  onChange: (value: PhotoValue, problem?: string) => void;
};

/** An optional round photo of a person: choose, change or take away. */
export function PhotoField({ name, saved, value, error, onChange }: PhotoFieldProps) {
  const current = saved && !value.remove ? saved : null;
  return (
    <div className="flex flex-col gap-2">
      <LogoInput
        label="Photo"
        required={false}
        hint="Optional. A clear photo of their face, ideally square and at least 400 px across. Big photos are resized for you. Without one, their initials show."
        previewClassName="size-24 rounded-full object-cover object-[50%_30%]"
        fit={personPhotoFit}
        file={value.file}
        current={current && <PersonPhoto name={name} src={current} className="size-24" />}
        error={error}
        onChange={(file, problem) => onChange({ file, remove: false }, problem)}
      />
      {(value.file || current) && (
        <Button variant="ghost" size="sm" className="self-start" onClick={() => onChange({ file: null, remove: true })}>
          Remove photo
        </Button>
      )}
    </div>
  );
}

/** Puts the photo's choice into a form for readPhotoChange. */
export function setPhoto(form: FormData, value: PhotoValue) {
  if (value.file) form.set("photo", value.file);
  else if (value.remove) form.set("removePhoto", "true");
}
