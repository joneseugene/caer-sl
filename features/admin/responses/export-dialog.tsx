"use client";

import { useState } from "react";
import { useQuery } from "@/components/query";
import { Button, Dialog, Icon, buttonClasses } from "@/components/ui";
import { routes } from "@/config/routes";

/** Each section has its own questions, so each is its own spreadsheet. */
export function ExportDialog({ sections }: { sections: { slug: string; letter: string; title: string }[] }) {
  const { params } = useQuery();
  const [open, setOpen] = useState(false);
  const [section, setSection] = useState(sections[0]?.slug ?? "");

  // The same search, region and dates as the list on screen.
  const query = new URLSearchParams({ section });
  for (const key of ["q", "region", "range", "from", "to"]) {
    const value = params.get(key);
    if (value) query.set(key, value);
  }
  const narrowed = query.size > 1;

  return (
    <>
      <Button
        variant="accent"
        size="sm"
        onClick={() => {
          const filtered = sections.find((s) => params.get("section")?.split(",").includes(s.slug));
          if (filtered) setSection(filtered.slug);
          setOpen(true);
        }}
      >
        <Icon name="download" size={18} /> Export CSV
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Export responses"
        description="Opens in Excel or Google Sheets, with one column per answer."
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <a
              href={`${routes.admin.exportCsv}?${query}`}
              download
              onClick={() => setOpen(false)}
              className={buttonClasses({ size: "sm" })}
            >
              <Icon name="download" size={18} /> Download
            </a>
          </>
        }
      >
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Which section?</legend>
          {sections.map((s) => (
            <label key={s.slug} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-2 text-[15px] hover:bg-surface">
              <input
                type="radio"
                name="export-section"
                checked={section === s.slug}
                onChange={() => setSection(s.slug)}
                className="size-4.5 shrink-0 accent-blue"
              />
              {s.letter}. {s.title}
            </label>
          ))}
        </fieldset>
        {narrowed && (
          <p className="mt-4 rounded-lg bg-yellow-soft px-4 py-3 text-sm">
            Your current search, region and date filters also apply to this file.
          </p>
        )}
      </Dialog>
    </>
  );
}
