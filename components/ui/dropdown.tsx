"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

type DropdownProps = {
  /** Read out for the button, which usually shows only an icon or initials. */
  label: string;
  trigger: ReactNode;
  triggerClassName?: string;
  /** Where the panel sits and how wide it is. Defaults to 16rem under the button's right edge. */
  panelClassName?: string;
  children: ReactNode;
};

/** A button that opens a small panel under it. Closes on Escape, on a click elsewhere, when a link or `data-close` button in it is used, and when focus leaves. */
export function Dropdown({ label, trigger, triggerClassName, panelClassName = "right-0 w-64", children }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={root}
      className="relative"
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => setOpen(!open)}
        className={cn(
          "cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue",
          triggerClassName,
        )}
      >
        {trigger}
      </button>
      {open && (
        <div
          id={panelId}
          onClick={(event) => {
            if ((event.target as Element).closest("a, [data-close]")) setOpen(false);
          }}
          className={cn(
            "absolute top-full z-30 mt-2 max-w-[calc(100vw-2rem)] rounded-xl border border-line bg-white text-navy shadow-lg",
            panelClassName,
          )}
        >
          {children}
        </div>
      )}
    </div>
  );
}
