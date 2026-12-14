"use client";

import { useState, useTransition } from "react";
import { Button, Dialog, Icon, TextArea, useToast } from "@/components/ui";
import { addUniversitiesAction } from "./actions";

/** Adds one university, or a pasted list of them. */
export function AddUniversities() {
  const toast = useToast();
  const [text, setText] = useState<string | null>(null);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();
  const close = () => setText(null);

  function open() {
    setError(undefined);
    setText("");
  }

  function save() {
    startTransition(async () => {
      const result = await addUniversitiesAction(text ?? "");
      if (!result.ok) return setError(result.message);
      const { added, skipped } = result.data;
      close();
      toast(`${added} ${added === 1 ? "university" : "universities"} added${skipped ? `, ${skipped} already in the list` : ""}`);
    });
  }

  return (
    <>
      <Button variant="accent" size="sm" onClick={open}>
        <Icon name="plus" size={18} /> Add universities
      </Button>
      <Dialog
        open={text !== null}
        onClose={close}
        title="Add universities"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={close}>
              Cancel
            </Button>
            <Button size="sm" disabled={pending} onClick={save}>
              {pending ? "Adding…" : "Add"}
            </Button>
          </>
        }
      >
        <TextArea label="Names" required hint="One per line." rows={6} value={text ?? ""} error={error} onChange={(e) => setText(e.target.value)} />
      </Dialog>
    </>
  );
}
