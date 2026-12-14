import { Skeleton } from "@/components/ui";

/** Shown while a page's first data loads. */
export function PageSkeleton({ tiles = 0 }: { tiles?: number }) {
  return (
    <div role="status">
      <span className="sr-only">Loading…</span>
      <Skeleton className="mb-6 h-9 w-52" />
      {tiles > 0 && (
        <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: tiles }, (_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      )}
      <Skeleton className="h-96" />
    </div>
  );
}
