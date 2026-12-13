import type { ReactNode } from "react";

export function AuthCard({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="flex w-full max-w-[420px] flex-col gap-6 rounded-2xl border border-line bg-white p-8">
      <div className="flex flex-col gap-1.5">
        <h1 className="font-serif text-[28px] font-semibold leading-tight">{title}</h1>
        {description && <p className="text-[15px] text-muted">{description}</p>}
      </div>
      {children}
      {footer && <div className="border-t border-line pt-4 text-[15px]">{footer}</div>}
    </div>
  );
}
