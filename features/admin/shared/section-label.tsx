import { cn } from "@/lib/cn";

type SectionLabelProps = { section: { letter: string; title: string }; className?: string };

/** A survey section's letter and name. */
export function SectionLabel({ section, className }: SectionLabelProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 text-left", className)}>
      <span className="flex size-6 shrink-0 items-center justify-center rounded bg-blue-soft text-xs font-bold text-blue">
        {section.letter}
      </span>
      <span>{section.title}</span>
    </span>
  );
}
