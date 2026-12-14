"use client";

import { useState } from "react";
import { Button, ConfirmDialog, Icon } from "@/components/ui";
import { useChange } from "../shared/use-change";
import { deletePartnerAction, setPartnerActiveAction } from "./actions";
import { PartnerDialog, type EditablePartner } from "./partner-dialog";

/** Edit a partner, hide it from the website, or delete it. */
export function PartnerActions({ partner }: { partner: EditablePartner & { active: boolean } }) {
  const { id, name, active } = partner;
  const [deleting, setDeleting] = useState(false);
  const { run, pending, error, clearError } = useChange();
  const visibility = useChange({ toastErrors: true });

  return (
    <div className="inline-flex items-center justify-end">
      <Button
        variant="ghost"
        size="sm"
        disabled={visibility.pending}
        aria-label={`${active ? "Hide" : "Show"} ${name}`}
        onClick={() =>
          visibility.run(() => setPartnerActiveAction(id, !active), active ? "Hidden from the website" : "Shown on the website")
        }
      >
        {active ? "Hide" : "Show"}
      </Button>
      <PartnerDialog partner={partner} />
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Delete ${name}`}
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
        title={`Delete ${name}?`}
        confirmLabel="Delete partner"
        pending={pending}
        error={error}
        onClose={() => setDeleting(false)}
        onConfirm={() => run(() => deletePartnerAction(id), `${name} was deleted`, () => setDeleting(false))}
      >
        <p className="text-left">The logo is deleted too. To take the partner off the website for now, hide it instead.</p>
      </ConfirmDialog>
    </div>
  );
}
