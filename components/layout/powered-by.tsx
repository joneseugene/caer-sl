import { siteConfig } from "@/config/site";
import { cn } from "@/lib/cn";

/** The "Developed by" credit every footer shows. Text takes the footer's colour; `linkClassName` colours the link. */
export function PoweredBy({ className, linkClassName }: { className?: string; linkClassName?: string }) {
  const { name, url } = siteConfig.poweredBy;
  return (
    <p className={cn("whitespace-nowrap", className)}>
      Developed by{" "}
      <a href={url} target="_blank" rel="noopener" className={cn("font-semibold hover:underline", linkClassName)}>
        {name}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </p>
  );
}
