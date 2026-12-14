"use client";

import { createContext, use, useCallback, useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./icon";

type Toast = { id: number; message: string; tone: "success" | "error" };
type ShowToast = (message: string, tone?: Toast["tone"]) => void;

const ToastContext = createContext<ShowToast | null>(null);

/** Shows a short message at the bottom of the screen. Errors stay until dismissed. */
export function useToast(): ShowToast {
  const show = use(ToastContext);
  if (!show) throw new Error("useToast must be used inside <ToastProvider>.");
  return show;
}

const SHOWN_FOR_MS = 4000;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const show = useCallback<ShowToast>((message, tone = "success") => setToast({ id: Date.now(), message, tone }), []);

  useEffect(() => {
    if (toast?.tone !== "success") return;
    const timer = setTimeout(() => setToast(null), SHOWN_FOR_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <ToastContext value={show}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center p-4">
        {toast && (
          <div
            key={toast.id}
            className={cn(
              "pointer-events-auto flex max-w-xl items-start gap-3 rounded-lg px-4 py-3 text-[15px] text-white",
              toast.tone === "error" ? "bg-danger" : "bg-navy",
            )}
          >
            {toast.tone === "success" && <Icon name="check" size={20} className="mt-0.5 shrink-0 text-yellow" />}
            <span>{toast.message}</span>
            <button type="button" aria-label="Dismiss" onClick={() => setToast(null)} className="-mr-1 shrink-0 p-0.5 text-white/80 hover:text-white">
              <Icon name="close" size={18} />
            </button>
          </div>
        )}
      </div>
    </ToastContext>
  );
}
