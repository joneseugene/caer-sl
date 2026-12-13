import type { ReactNode } from "react";

export function AdminPageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-1">
        <h1 className="font-serif text-[30px] font-semibold">{title}</h1>
        {description && <p className="text-muted">{description}</p>}
      </div>
      {actions}
    </div>
  );
}
