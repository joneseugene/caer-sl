"use client";

import { useState } from "react";
import { Button, ConfirmDialog, Dialog, Icon, TextInput } from "@/components/ui";
import { deletePartAction, movePartAction, savePartAction } from "./actions";
import { MoveButtons } from "./move-buttons";
import { useChange } from "../shared/use-change";

type PartDialogProps = { slug: string; part?: { id: string; title: string } };

/** The button and form that add or rename a part. */
export function PartDialog({ slug, part }: PartDialogProps) {
  const [title, setTitle] = useState<string | null>(null);
  const { run, pending, error, clearError } = useChange();
  const close = () => setTitle(null);
  const save = () => run(() => savePartAction(slug, part?.id ?? null, title ?? ""), part ? "Part renamed" : "Part added", close);
  const open = () => {
    clearError();
    setTitle(part?.title ?? "");
  };

  return (
    <>
      {part ? (
        <Button variant="ghost" size="icon" aria-label={`Rename ${part.title}`} onClick={open}>
          <Icon name="edit" size={18} />
        </Button>
      ) : (
        <Button variant="outline" size="sm" className="self-start bg-white" onClick={open}>
          <Icon name="plus" size={18} /> Add part
        </Button>
      )}
      <Dialog
        open={title !== null}
        onClose={close}
        title={part ? "Rename part" : "Add a part"}
        description={part ? undefined : "Each part is one step of the form."}
        footer={
          <>
            <Button variant="outline" size="sm" onClick={close}>
              Cancel
            </Button>
            <Button size="sm" disabled={pending} onClick={save}>
              {pending ? "Saving…" : "Save"}
            </Button>
          </>
        }
      >
        <TextInput
          label="Name"
          required
          value={title ?? ""}
          error={error}
          maxLength={100}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !pending && save()}
        />
      </Dialog>
    </>
  );
}

type PartActionsProps = { slug: string; part: { id: string; title: string }; isFirst: boolean; isLast: boolean; isEmpty: boolean };

export function PartActions({ slug, part, isFirst, isLast, isEmpty }: PartActionsProps) {
  const [deleting, setDeleting] = useState(false);
  const { run, pending, error } = useChange();
  const only = isFirst && isLast;
  return (
    <div className="flex items-center">
      {!only && (
        <MoveButtons name={part.title} isFirst={isFirst} isLast={isLast} move={(d) => movePartAction(slug, part.id, d)} />
      )}
      <PartDialog slug={slug} part={part} />
      {isEmpty && !only && (
        <Button variant="ghost" size="icon" aria-label={`Delete ${part.title}`} onClick={() => setDeleting(true)}>
          <Icon name="trash" size={18} />
        </Button>
      )}
      <ConfirmDialog
        open={deleting}
        danger
        title={`Delete ${part.title}?`}
        confirmLabel="Delete part"
        pending={pending}
        error={error}
        onClose={() => setDeleting(false)}
        onConfirm={() => run(() => deletePartAction(slug, part.id), "Part deleted", () => setDeleting(false))}
      >
        <p>This part has no questions.</p>
      </ConfirmDialog>
    </div>
  );
}
