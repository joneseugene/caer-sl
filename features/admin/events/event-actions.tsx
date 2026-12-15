"use client";

import { useState } from "react";
import { Button, ButtonLink, ConfirmDialog, Icon } from "@/components/ui";
import { routes } from "@/config/routes";
import { useChange } from "../shared/use-change";
import { deleteEventAction, setEventActiveAction } from "./actions";

/** Show or hide an event on the website, edit it, or delete it. */
export function EventActions({ event }: { event: { id: string; title: string; active: boolean } }) {
  const { id, title, active } = event;
  const [deleting, setDeleting] = useState(false);
  const { run, pending, error, clearError } = useChange();
  const visibility = useChange({ toastErrors: true });

  return (
    <div className="inline-flex items-center justify-end">
      <Button
        variant="ghost"
        size="sm"
        disabled={visibility.pending}
        aria-label={`${active ? "Hide" : "Show"} ${title}`}
        onClick={() => visibility.run(() => setEventActiveAction(id, !active), active ? "Hidden from the website" : "Shown on the website")}
      >
        {active ? "Hide" : "Show"}
      </Button>
      <ButtonLink href={routes.admin.event(id)} variant="ghost" size="icon" aria-label={`Edit ${title}`}>
        <Icon name="edit" size={18} />
      </ButtonLink>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Delete ${title}`}
        onClick={() => {
          clearError();
          setDeleting(true);
        }}
      >
        <Icon name="trash" size={18} />
      </Button>
      <ConfirmDialog
        open={deleting}
        danger
        title={`Delete ${title}?`}
        confirmLabel="Delete event"
        pending={pending}
        error={error}
        onClose={() => setDeleting(false)}
        onConfirm={() => run(() => deleteEventAction(id), "Event deleted", () => setDeleting(false))}
      >
        <p className="text-left">Its picture and story are deleted too, and its page stops working. To take it off the website for now, hide it instead.</p>
      </ConfirmDialog>
    </div>
  );
}
