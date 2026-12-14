"use client";

import { useState } from "react";
import { Button, ConfirmDialog, Dialog, Icon, TextInput } from "@/components/ui";
import { useChange } from "../shared/use-change";
import { deleteUniversityAction, renameUniversityAction, setUniversityActiveAction } from "./actions";

/** Rename a university, hide it from forms, or delete it. */
export function UniversityActions({ university }: { university: { id: string; name: string; active: boolean } }) {
  const { id, name, active } = university;
  const [draft, setDraft] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const { run, pending, error, clearError } = useChange();
  const visibility = useChange({ toastErrors: true });
  const closeRename = () => setDraft(null);

  return (
    <div className="inline-flex items-center justify-end">
      <Button
        variant="ghost"
        size="sm"
        disabled={visibility.pending}
        aria-label={`${active ? "Hide" : "Show"} ${name}`}
        onClick={() => visibility.run(() => setUniversityActiveAction(id, !active), active ? "Hidden from forms" : "Shown in forms")}
      >
        {active ? "Hide" : "Show"}
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Rename ${name}`}
        onClick={() => {
          clearError();
          setDraft(name);
        }}
      >
        <Icon name="edit" size={18} />
      </Button>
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
      <Dialog
        open={draft !== null}
        onClose={closeRename}
        className="text-left"
        title="Rename university"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={closeRename}>
              Cancel
            </Button>
            <Button
              size="sm"
              disabled={pending}
              onClick={() => run(() => renameUniversityAction(id, draft ?? ""), "University saved", closeRename)}
            >
              {pending ? "Saving…" : "Save"}
            </Button>
          </>
        }
      >
        <TextInput
          label="Name"
          required
          hint="Past answers show the new name too."
          value={draft ?? ""}
          error={error}
          onChange={(e) => setDraft(e.target.value)}
        />
      </Dialog>
      <ConfirmDialog
        open={deleting}
        danger
        title={`Delete ${name}?`}
        confirmLabel="Delete university"
        pending={pending}
        error={error}
        onClose={() => setDeleting(false)}
        onConfirm={() => run(() => deleteUniversityAction(id), `${name} was deleted`, () => setDeleting(false))}
      >
        <p className="text-left">It will no longer be offered in survey forms.</p>
      </ConfirmDialog>
    </div>
  );
}
