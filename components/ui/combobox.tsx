"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./icon";

export type SelectOption = {
  value: string;
  label: string;
  /** Stays in sight at the end of the list, whatever is typed, e.g. "Other". */
  pinned?: boolean;
};

type ComboboxProps = {
  value: string;
  options: readonly SelectOption[];
  onChange: (value: string) => void;
  /** Shown while nothing is chosen. */
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  /** Looks of the closed control. */
  className?: string;
  id?: string;
  /** Needed when no <label> points at `id`. */
  "aria-label"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
};

const plain = (text: string) => text.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");

/** Options that contain every word typed, in any order. */
function search(options: readonly SelectOption[], query: string) {
  const words = plain(query).split(/\s+/).filter(Boolean);
  return options.filter((o) => o.pinned || words.every((word) => plain(o.label).includes(word)));
}

const GAP = 6;
const MARGIN = 8;
const MAX_HEIGHT = 340;

/** Puts the panel under its button, or above when there is more room there. */
function place(panel: HTMLElement, button: HTMLElement) {
  const at = button.getBoundingClientRect();
  const screen = { width: document.documentElement.clientWidth, height: window.visualViewport?.height ?? window.innerHeight };
  const below = screen.height - at.bottom - GAP - MARGIN;
  const above = at.top - GAP - MARGIN;
  const up = below < Math.min(MAX_HEIGHT, 240) && above > below;
  const width = Math.min(Math.max(at.width, 224), screen.width - 2 * MARGIN);
  Object.assign(panel.style, {
    width: `${width}px`,
    left: `${Math.max(MARGIN, Math.min(at.left, screen.width - width - MARGIN))}px`,
    top: up ? "auto" : `${at.bottom + GAP}px`,
    bottom: up ? `${window.innerHeight - at.top + GAP}px` : "auto",
    maxHeight: `${Math.max(120, Math.min(MAX_HEIGHT, up ? above : below))}px`,
  });
}

/**
 * A select with a search box. The panel is a native popover, so nothing around
 * it can cut it off, and Escape or a click elsewhere closes only the panel.
 */
export function Combobox({ value, options, onChange, placeholder = "Choose…", disabled, required, className, id, ...aria }: ComboboxProps) {
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const shown = search(options, query);
  const chosen = options.find((o) => o.value === value);
  const optionId = (index: number) => `${listId}-${index}`;

  // Follow the button when the page or a dialog scrolls, or the phone's keyboard opens.
  useEffect(() => {
    if (!open) return;
    const follow = (event?: Event) => {
      if (event?.target instanceof Node && panel.current?.contains(event.target)) return;
      if (panel.current && button.current) place(panel.current, button.current);
    };
    window.addEventListener("scroll", follow, true);
    window.addEventListener("resize", follow);
    window.visualViewport?.addEventListener("resize", follow);
    return () => {
      window.removeEventListener("scroll", follow, true);
      window.removeEventListener("resize", follow);
      window.visualViewport?.removeEventListener("resize", follow);
    };
  }, [open]);

  useEffect(() => {
    if (open) list.current?.querySelector("[data-active]")?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  function choose(option: SelectOption) {
    panel.current?.hidePopover();
    button.current?.focus();
    if (option.value !== value) onChange(option.value);
  }

  function onKeyDown(event: KeyboardEvent) {
    const last = shown.length - 1;
    if (event.key === "ArrowDown") setActive(active >= last ? 0 : active + 1);
    else if (event.key === "ArrowUp") setActive(active <= 0 ? last : active - 1);
    else if (event.key === "Enter") {
      if (shown[active]) choose(shown[active]);
    } else if (event.key === "Tab") {
      panel.current?.hidePopover();
      button.current?.focus();
      return;
    } else return;
    event.preventDefault();
  }

  return (
    <>
      <button
        ref={button}
        type="button"
        role="combobox"
        id={id}
        disabled={disabled}
        popoverTarget={`${listId}-panel`}
        aria-required={required || undefined}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onKeyDown={(event) => {
          if (open || (event.key !== "ArrowDown" && event.key !== "ArrowUp")) return;
          event.preventDefault();
          event.currentTarget.click();
        }}
        className={cn(
          "flex cursor-pointer items-center justify-between gap-2 text-left focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue disabled:cursor-not-allowed disabled:bg-surface disabled:text-muted",
          className,
        )}
        {...aria}
      >
        <span className={cn("min-w-0 truncate", !chosen && "text-muted")}>{chosen?.label ?? placeholder}</span>
        <Icon name="chevronDown" size={16} className="shrink-0 text-muted" />
      </button>
      <div
        ref={panel}
        id={`${listId}-panel`}
        popover="auto"
        onBeforeToggle={(event) => {
          const opening = event.newState === "open";
          if (opening) {
            place(event.currentTarget, button.current!);
            setQuery("");
            setActive(Math.max(0, options.findIndex((o) => o.value === value)));
          }
          setOpen(opening);
        }}
        onToggle={(event) => {
          if (event.newState === "open") input.current?.focus({ preventScroll: true });
        }}
        className="fixed inset-auto m-0 overflow-hidden rounded-lg border border-line bg-white p-0 text-left text-navy shadow-lg open:flex open:flex-col"
      >
        {open && (
          <>
            <div className="relative shrink-0 border-b border-line">
              <Icon name="search" size={16} className="pointer-events-none absolute left-3 top-3.5 text-muted" />
              <input
                ref={input}
                type="text"
                role="combobox"
                aria-label="Search the list"
                aria-autocomplete="list"
                aria-expanded="true"
                aria-controls={listId}
                aria-activedescendant={shown[active] ? optionId(active) : undefined}
                autoComplete="off"
                spellCheck={false}
                placeholder="Search"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActive(0);
                }}
                onKeyDown={onKeyDown}
                // 16px, or iPhones zoom in on the page.
                className="h-11 w-full bg-white pl-9 pr-3 text-base font-normal text-navy outline-none placeholder:text-muted/70 sm:text-[15px]"
              />
            </div>
            <ul ref={list} id={listId} role="listbox" className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-1">
              {shown.map((option, index) => (
                <li
                  key={option.value}
                  id={optionId(index)}
                  role="option"
                  aria-selected={option.value === value}
                  data-active={index === active ? "" : undefined}
                  onPointerMove={() => index !== active && setActive(index)}
                  onClick={() => choose(option)}
                  className={cn(
                    "flex min-h-10 cursor-pointer scroll-mb-12 items-center justify-between gap-3 rounded-md px-3 py-2 text-[15px] font-normal leading-snug",
                    option.pinned && "sticky -bottom-1 shadow-[0_-1px_0_var(--color-line)]",
                    index === active ? "bg-blue-soft" : option.pinned && "bg-white",
                  )}
                >
                  <span className={cn("min-w-0 break-words", option.value === value && "font-semibold")}>{option.label}</span>
                  {option.value === value && <Icon name="check" size={16} className="shrink-0 text-blue" />}
                </li>
              ))}
            </ul>
            {!shown.some((o) => !o.pinned) && (
              <p role="status" className="shrink-0 border-t border-line px-4 py-2.5 text-sm font-normal text-muted">
                Nothing in the list matches.
              </p>
            )}
          </>
        )}
      </div>
    </>
  );
}
