"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import { FieldError, Icon, RequiredMark } from "@/components/ui";
import { cn } from "@/lib/cn";
import { checkLogo, logoTypes } from "./partner-schema";

type LogoInputProps = {
  file: File | null;
  /** The saved logo, until a new one is chosen. */
  current?: ReactNode;
  error?: string;
  onChange: (file: File | null, problem?: string) => void;
};

/** Picks a logo and shows it straight away. */
export function LogoInput({ file, current, error, onChange }: LogoInputProps) {
  const id = useId();
  const [preview, setPreview] = useState<string>();

  useEffect(() => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPreview(String(reader.result));
    reader.readAsDataURL(file);
    return () => {
      reader.onload = null;
    };
  }, [file]);

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold">
        Logo
        <RequiredMark spoken />
      </label>
      <div
        className={cn(
          "relative flex min-h-36 flex-col items-center justify-center gap-3 rounded-lg border border-dashed p-4 text-center hover:bg-surface has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-blue",
          error ? "border-danger" : "border-line-input",
        )}
      >
        {file && preview ? (
          // eslint-disable-next-line @next/next/no-img-element -- the file is only in this browser so far
          <img src={preview} alt="" className="h-20 max-w-full object-contain" />
        ) : (
          (!file && current) || <Icon name="plus" className="text-muted" />
        )}
        <span className="max-w-full truncate text-sm font-semibold text-blue">
          {file ? file.name : current ? "Change logo" : "Choose a picture"}
        </span>
        <input
          id={id}
          type="file"
          accept={logoTypes.join()}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-note`}
          className="absolute inset-0 cursor-pointer opacity-0"
          onChange={(event) => {
            const picked = event.target.files?.[0];
            event.target.value = "";
            if (!picked) return;
            const problem = checkLogo(picked);
            onChange(problem ? file : picked, problem ?? undefined);
          }}
        />
      </div>
      {error ? (
        <FieldError id={`${id}-note`} message={error} />
      ) : (
        <p id={`${id}-note`} className="text-[13px] text-muted">
          PNG, JPG or WebP, under 2 MB.
        </p>
      )}
    </div>
  );
}
