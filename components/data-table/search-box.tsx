"use client";

import { useEffect, useRef, useState } from "react";
import { useQuery } from "@/components/query";
import { Icon } from "@/components/ui";
import { cn } from "@/lib/cn";
import { MAX_SEARCH } from "@/lib/list-params";

const TYPING_PAUSE_MS = 300;

/** Searches on the server shortly after typing stops. */
export function SearchBox({ label, className }: { label: string; className?: string }) {
  const { params, update } = useQuery();
  const query = params.get("q") ?? "";
  const [text, setText] = useState(query);
  // The last search seen in the URL, and the last one sent from here. When the
  // URL changes to something we didn't send (the back button), follow it.
  const [seen, setSeen] = useState(query);
  const [sent, setSent] = useState(query);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  if (query !== seen) {
    setSeen(query);
    if (query !== sent) {
      setText(query);
      setSent(query);
    }
  }

  function search(value: string) {
    clearTimeout(timer.current);
    setSent(value.trim());
    update({ q: value.trim() }, { replace: true });
  }

  return (
    <form
      role="search"
      className={cn("relative", className)}
      onSubmit={(e) => {
        e.preventDefault();
        search(text);
      }}
    >
      <Icon name="search" size={18} className="pointer-events-none absolute left-3 top-3 text-muted" />
      <input
        type="text"
        enterKeyHint="search"
        autoComplete="off"
        maxLength={MAX_SEARCH}
        aria-label={label}
        placeholder={label}
        value={text}
        onChange={(e) => {
          const value = e.target.value;
          setText(value);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => search(value), TYPING_PAUSE_MS);
        }}
        className="h-10 w-full rounded-md border border-line-strong bg-white pl-10 pr-10 text-sm text-navy placeholder:text-muted"
      />
      {text && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            setText("");
            search("");
          }}
          className="absolute right-0 top-0 flex size-10 items-center justify-center text-muted hover:text-navy"
        >
          <Icon name="close" size={16} />
        </button>
      )}
    </form>
  );
}
