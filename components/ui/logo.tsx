import Link from "next/link";
import { routes } from "@/config/routes";
import { cn } from "@/lib/cn";

/**
 * The CAER-SL wordmark. To use an image logo instead, put it in /public
 * and swap the mark below for next/image: every page uses this component.
 */
export function Logo({ tone = "dark", className }: { tone?: "dark" | "light"; className?: string }) {
  return (
    <Link
      href={routes.home}
      aria-label="CAER-SL home"
      className={cn("inline-flex items-center gap-2.5 no-underline", className)}
    >
      <span
        aria-hidden="true"
        className="flex h-10 items-center rounded-md bg-navy px-2.5 font-serif text-[15px] font-semibold tracking-wide text-white"
      >
        CAER<span className="text-yellow">-</span>SL
      </span>
      <span
        className={cn(
          "hidden text-[13px] leading-tight sm:block",
          tone === "dark" ? "text-muted" : "text-white/75",
        )}
      >
        Centre for Academic
        <br />
        Excellence and Research
      </span>
    </Link>
  );
}
