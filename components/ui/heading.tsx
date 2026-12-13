import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export function SectionHeading({ className, ...props }: ComponentProps<"h2">) {
  return (
    <h2
      className={cn("font-serif text-[clamp(28px,3vw,34px)] font-semibold leading-tight", className)}
      {...props}
    />
  );
}
