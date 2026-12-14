"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { Icon } from "./icon";

type Placement = "center" | "left" | "right";

const placements: Record<Placement, string> = {
  // A sheet from the bottom on phones, centred from tablets up.
  center:
    "mx-auto mb-0 mt-auto max-h-[92dvh] w-full max-w-full rounded-t-2xl sm:my-auto sm:max-h-[85dvh] sm:w-[calc(100%-3rem)] sm:max-w-xl sm:rounded-2xl",
  right: "my-0 ml-auto mr-0 h-dvh max-h-dvh w-full max-w-md [--dialog-from:24px_0]",
  left: "my-0 ml-0 mr-auto h-dvh max-h-dvh w-72 max-w-[85vw] [--dialog-from:-24px_0]",
};

type ModalProps = {
  open: boolean;
  onClose: () => void;
  placement?: Placement;
  className?: string;
  children: ReactNode;
};

/**
 * The bare modal: a native <dialog>, so focus stays inside it and the page
 * behind is inert. It never closes on an outside click or tap, only through
 * `onClose`: its own buttons, or the Escape key. Give a field `data-autofocus`
 * to start there.
 */
export function Modal({
  open,
  onClose,
  placement = "center",
  className,
  children,
  ...aria
}: ModalProps & { "aria-label"?: string; "aria-labelledby"?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const closedByCode = useRef(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;
    dialog.showModal();
    // The browser starts at the first button, which is usually "Close".
    dialog.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    return () => {
      if (!dialog.open) return;
      closedByCode.current = true;
      dialog.close();
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={() => {
        // Only tell the owner about closes it didn't ask for (Escape).
        if (closedByCode.current) closedByCode.current = false;
        else onClose();
      }}
      className={cn("overflow-hidden bg-white p-0 text-navy open:flex open:flex-col", placements[placement], className)}
      {...aria}
    >
      {open && children}
    </dialog>
  );
}

/** A modal with a title bar, a scrolling body and an optional row of buttons. */
export function Dialog({
  title,
  description,
  footer,
  children,
  onClose,
  ...props
}: ModalProps & { title: ReactNode; description?: ReactNode; footer?: ReactNode }) {
  const titleId = useId();
  return (
    <Modal aria-labelledby={titleId} onClose={onClose} {...props}>
      <header className="flex items-start gap-4 border-b border-line px-5 py-4">
        <div className="min-w-0 flex-1">
          <h2 id={titleId} className="text-lg font-semibold leading-snug">
            {title}
          </h2>
          {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
        </div>
        <Button variant="ghost" size="icon" aria-label="Close" onClick={onClose} className="-mr-2 -mt-1">
          <Icon name="close" size={20} />
        </Button>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5">{children}</div>
      {footer && <footer className="flex flex-wrap justify-end gap-2 border-t border-line px-5 py-4">{footer}</footer>}
    </Modal>
  );
}
