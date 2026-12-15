"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Dialog } from "./dialog";

type DialogCardProps = {
  /** The card, shown as it is. */
  children: ReactNode;
  /** The dialog's title. */
  title: string;
  description?: ReactNode;
  /** Everything, shown in the dialog. */
  full: ReactNode;
  /** What the card opens, for screen readers, e.g. "Read Jane's full testimonial". */
  label: string;
  className?: string;
};

/**
 * A card that opens its whole content in a dialog when clicked anywhere, so
 * the card itself can stay short. A button covers the card, like a link
 * covering an event card. Style hover with `group-hover:`.
 */
export function DialogCard({ children, title, description, full, label, className }: DialogCardProps) {
  const [open, setOpen] = useState(false);
  return (
    <div className={cn("group relative", className)}>
      {children}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="absolute inset-0 cursor-pointer rounded-xl focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue"
      >
        <span className="sr-only">{label}</span>
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} title={title} description={description}>
        {full}
      </Dialog>
    </div>
  );
}
