import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Tone = "info" | "success" | "error";

const tones: Record<Tone, string> = {
  info: "bg-surface text-navy",
  success: "bg-green-soft text-navy",
  error: "bg-danger-soft text-danger",
};

export function Alert({ tone = "info", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn("rounded-lg px-4 py-3 text-[15px]", tones[tone])}
    >
      {children}
    </div>
  );
}
