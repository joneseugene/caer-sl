"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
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
  /** The text, cut to `lines` lines on the card. */
  children: ReactNode;
  lines: keyof typeof clamps;
  /** The dialog's title, and who or what "Read more" is about for screen readers. */
  title: string;
  description?: ReactNode;
  /** Everything, shown in the dialog. */
  full: ReactNode;
  className?: string;
  textClassName?: string;
  /** The element holding the text. */
  as?: "div" | "blockquote";
};

/**
 * Keeps cards the same size: long text stops after a few lines, and only then
 * does a "Read more" button appear, opening the whole of it in a dialog.
 */
export function ReadMore({ children, lines, title, description, full, className, textClassName, as: Text = "div" }: ReadMoreProps) {
  const textRef = useRef<HTMLElement>(null);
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
    <div className={cn("flex flex-col items-start gap-2", className)}>
      <Text ref={textRef as RefObject<HTMLQuoteElement & HTMLDivElement>} className={cn(clamps[lines], textClassName)}>
        {children}
      </Text>
      {cut && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1 rounded-sm text-[15px] font-semibold text-blue hover:underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue"
        >
          Read more<span className="sr-only">: {title}</span>
          <Icon name="arrowRight" size={16} />
        </button>
      )}
      <Dialog open={open} onClose={() => setOpen(false)} title={title} description={description}>
        {full}
      </Dialog>
    </div>
  );
}
