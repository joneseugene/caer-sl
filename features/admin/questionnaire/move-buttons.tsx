"use client";

import { Button, Icon } from "@/components/ui";
import type { ActionResult } from "../server/run-change";
import { useChange } from "../shared/use-change";

type MoveButtonsProps = {
  /** What is being moved, for screen readers. */
  name: string;
  isFirst: boolean;
  isLast: boolean;
  /** A server action that already knows which item to move. */
  move: (direction: "up" | "down") => Promise<ActionResult<unknown>>;
};

export function MoveButtons({ name, isFirst, isLast, move }: MoveButtonsProps) {
  const { run, pending } = useChange({ toastErrors: true });
  return (
    <span className="inline-flex">
      {(["up", "down"] as const).map((direction) => (
        <Button
          key={direction}
          variant="ghost"
          size="icon"
          aria-label={`Move ${name} ${direction}`}
          disabled={pending || (direction === "up" ? isFirst : isLast)}
          className="disabled:bg-transparent disabled:opacity-35"
          onClick={() => run(() => move(direction), `Moved ${name} ${direction}`)}
        >
          <Icon name={direction === "up" ? "chevronUp" : "chevronDown"} size={18} />
        </Button>
      ))}
    </span>
  );
}
