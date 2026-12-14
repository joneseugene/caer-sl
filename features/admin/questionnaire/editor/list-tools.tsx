"use client";

import { Button, Icon } from "@/components/ui";

/** Swaps two entries of a list. */
export function swap<T>(items: readonly T[], from: number, to: number): T[] {
  const next = [...items];
  [next[from], next[to]] = [next[to], next[from]];
  return next;
}

type ListRowButtonsProps = {
  name: string;
  isFirst: boolean;
  isLast: boolean;
  onMove: (step: -1 | 1) => void;
  onRemove: () => void;
};

export function ListRowButtons({ name, isFirst, isLast, onMove, onRemove }: ListRowButtonsProps) {
  const off = "disabled:bg-transparent disabled:opacity-35";
  return (
    <span className="flex shrink-0">
      <Button variant="ghost" size="icon" className={off} aria-label={`Move ${name} up`} disabled={isFirst} onClick={() => onMove(-1)}>
        <Icon name="chevronUp" size={18} />
      </Button>
      <Button variant="ghost" size="icon" className={off} aria-label={`Move ${name} down`} disabled={isLast} onClick={() => onMove(1)}>
        <Icon name="chevronDown" size={18} />
      </Button>
      <Button variant="ghost" size="icon" aria-label={`Remove ${name}`} onClick={onRemove}>
        <Icon name="close" size={18} />
      </Button>
    </span>
  );
}

/** What was removed after people had answered. It can be brought back. */
export function RemovedList({ items, onRestore }: { items: { key: string; label: string }[]; onRestore: (key: string) => void }) {
  if (items.length === 0) return null;
  return (
    <details className="rounded-lg border border-line px-4 py-2.5 text-sm">
      <summary className="cursor-pointer font-medium">Removed, kept for past answers ({items.length})</summary>
      <ul className="mt-2">
        {items.map((item) => (
          <li key={item.key} className="flex items-center justify-between gap-3 text-muted">
            {item.label}
            <Button variant="ghost" size="sm" onClick={() => onRestore(item.key)}>
              Restore
            </Button>
          </li>
        ))}
      </ul>
    </details>
  );
}
