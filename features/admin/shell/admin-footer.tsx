import { PoweredBy } from "@/components/layout/powered-by";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/cn";
import { shellWidth } from "../constants";

export function AdminFooter() {
  return (
    <footer className="border-t border-line text-[13px] text-muted">
      <div className={cn(shellWidth, "flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-4")}>
        <p>
          {siteConfig.name} · {siteConfig.survey.name} {siteConfig.survey.cycle}
        </p>
        <PoweredBy linkClassName="text-blue" />
      </div>
    </footer>
  );
}
