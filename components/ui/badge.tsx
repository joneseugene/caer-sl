import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type Tone = "neutral" | "blue" | "yellow";

const tones: Record<Tone, string> = {
  neutral: "bg-surface text-muted",
  blue: "bg-blue-soft text-blue",
  yellow: "bg-yellow-soft text-navy",
};

export function Badge({ tone = "neutral", className, ...props }: ComponentProps<"span"> & { tone?: Tone }) {
  return (
    <span
      className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold", tones[tone], className)}
      {...props}
    />
  );
}
