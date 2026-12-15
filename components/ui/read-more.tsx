"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Dialog } from "./dialog";
import { Icon } from "./icon";

/** Written out in full so Tailwind sees each class. */
const clamps = {
  2: "line-clamp-2",
  3: "line-clamp-3",
  4: "line-clamp-4",
  5: "line-clamp-5",
} as const;

type ReadMoreProps = {
  /** The text, cut to `lines` lines on the card. May be left out when `always` is set. */
  children?: ReactNode;
  /** Show the button even when nothing is cut: the dialog holds more than the text. */
  always?: boolean;
  /** The button's words. */
  label?: string;
  lines: keyof typeof clamps;
  /** The dialog's title, and who or what "Read more" is about for screen readers. */
  title: string;
  description?: ReactNode;
  /** Everything, shown in the dialog. */
  full: ReactNode;
  /** Lines up the text and the button: on the left, or in the middle of a centred card. */
  align?: "start" | "center";
  className?: string;
  textClassName?: string;
  /** Replaces the button's own look. */
  buttonClassName?: string;
  /** For the full-width row the button sits in, at the card's bottom: e.g. a divider above it. */
  footerClassName?: string;
};

/** The dialog sits inside too, so only the text itself is centred, not the dialog's title. */
const aligns = {
  start: { box: "items-start", text: "", footer: "justify-start" },
  center: { box: "items-center", text: "text-center", footer: "justify-center" },
};

const linkLook =
  "inline-flex items-center gap-1 rounded-sm text-[15px] font-semibold text-blue hover:underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue";

/**
 * Keeps cards the same size: long text stops after a few lines, and only then
 * does a "Read more" button appear, opening the whole of it in a dialog.
 */
export function ReadMore({
  children,
  always = false,
  label = "Read more",
  lines,
  title,
  description,
  full,
  align = "start",
  className,
  textClassName,
  buttonClassName,
  footerClassName,
}: ReadMoreProps) {
  const textRef = useRef<HTMLDivElement>(null);
  const [cut, setCut] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const text = textRef.current;
    if (!text) return;
    // Whether it is cut depends on the card's width, so check again when that changes.
    const check = () => setCut(text.scrollHeight > text.clientHeight + 1);
    check();
    const observer = new ResizeObserver(check);
    observer.observe(text);
    return () => observer.disconnect();
  }, []);

  return (
    <div className={cn("flex flex-col gap-2", aligns[align].box, className)}>
      {children && (
        <div ref={textRef} className={cn(clamps[lines], aligns[align].text, textClassName)}>
          {children}
        </div>
      )}
      {(cut || always) && (
        // A full-width row at the bottom of a stretched card, so the buttons of a
        // row line up, and the row (not the button's own width) places the button.
        <div className={cn("mt-auto flex w-full self-stretch", aligns[align].footer, footerClassName)}>
          <button type="button" onClick={() => setOpen(true)} className={buttonClassName ?? linkLook}>
            {label}
            <span className="sr-only">: {title}</span>
            <Icon name="arrowRight" size={16} />
          </button>
        </div>
      )}
      <Dialog open={open} onClose={() => setOpen(false)} title={title} description={description}>
        {full}
      </Dialog>
    </div>
  );
}
