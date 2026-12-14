import { QueryLink } from "@/components/query";
import { Icon, buttonClasses } from "@/components/ui";
import { PageSizeSelect } from "./page-size-select";

/** 1 … 4 5 6 … 12, always showing the first, last and neighbouring pages. */
function pageNumbers(page: number, pages: number): (number | "gap")[] {
  const wanted = [1, page - 1, page, page + 1, pages].filter((n) => n >= 1 && n <= pages);
  const shown = [...new Set(wanted)].sort((a, b) => a - b);
  return shown.flatMap((n, i) => {
    const step = i > 0 ? n - shown[i - 1] : 1;
    if (step === 2) return [n - 1, n];
    return step > 2 ? ["gap" as const, n] : [n];
  });
}

const pagePatch = (n: number) => ({ page: n === 1 ? null : String(n) });

type PaginationProps = { page: number; pageSize: number; total: number; label: string };

export function Pagination({ page, pageSize, total, label }: PaginationProps) {
  if (total === 0) return null;
  const pages = Math.ceil(total / pageSize);
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line px-4 py-3 text-sm">
      <div className="flex items-center gap-3 text-muted">
        <span role="status">
          <strong className="font-semibold text-navy">
            {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)}
          </strong>{" "}
          of {total.toLocaleString("en-GB")}
        </span>
        <PageSizeSelect pageSize={pageSize} />
      </div>
      {pages > 1 && (
        <nav aria-label={`${label} pages`} className="flex items-center gap-1">
          <Step to={page - 1} disabled={page === 1} label="Previous page" icon="chevronLeft" />
          <span className="px-2 sm:hidden">
            Page {page} of {pages}
          </span>
          <ol className="hidden items-center gap-1 sm:flex">
            {pageNumbers(page, pages).map((n, i) => (
              <li key={n === "gap" ? `gap-${i}` : n}>
                {n === "gap" ? (
                  <span className="px-1.5 text-muted">…</span>
                ) : (
                  <QueryLink
                    patch={pagePatch(n)}
                    aria-label={`Page ${n}`}
                    aria-current={n === page ? "page" : undefined}
                    className={buttonClasses({ variant: n === page ? "primary" : "ghost", size: "icon" })}
                  >
                    {n}
                  </QueryLink>
                )}
              </li>
            ))}
          </ol>
          <Step to={page + 1} disabled={page === pages} label="Next page" icon="chevronRight" />
        </nav>
      )}
    </div>
  );
}

type StepProps = { to: number; disabled: boolean; label: string; icon: "chevronLeft" | "chevronRight" };

function Step({ to, disabled, label, icon }: StepProps) {
  const className = buttonClasses({ variant: "outline", size: "icon" });
  if (disabled) {
    return (
      <span aria-hidden="true" className={`${className} pointer-events-none opacity-40`}>
        <Icon name={icon} size={18} />
      </span>
    );
  }
  return (
    <QueryLink patch={pagePatch(to)} aria-label={label} className={className}>
      <Icon name={icon} size={18} />
    </QueryLink>
  );
}
