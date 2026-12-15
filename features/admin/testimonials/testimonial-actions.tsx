"use client";

import { useState } from "react";
import { Button, ConfirmDialog, Icon } from "@/components/ui";
import { useChange } from "../shared/use-change";
import { deleteTestimonialAction, setTestimonialActiveAction } from "./actions";
import { TestimonialDialog, type EditableTestimonial } from "./testimonial-dialog";

/** Edit a testimonial, hide it from the website, or delete it. */
export function TestimonialActions({ testimonial }: { testimonial: EditableTestimonial & { active: boolean } }) {
  const { id, name, active } = testimonial;
  const [deleting, setDeleting] = useState(false);
  const { run, pending, error, clearError } = useChange();
  const visibility = useChange({ toastErrors: true });

  return (
    <div className="inline-flex items-center justify-end">
      <Button
        variant="ghost"
        size="sm"
        disabled={visibility.pending}
        aria-label={`${active ? "Hide" : "Show"} ${name}'s testimonial`}
        onClick={() =>
          visibility.run(() => setTestimonialActiveAction(id, !active), active ? "Hidden from the website" : "Shown on the website")
        }
      >
        {active ? "Hide" : "Show"}
      </Button>
      <TestimonialDialog testimonial={testimonial} />
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Delete ${name}'s testimonial`}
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
        title={`Delete ${name}'s testimonial?`}
        confirmLabel="Delete testimonial"
        pending={pending}
        error={error}
        onClose={() => setDeleting(false)}
        onConfirm={() => run(() => deleteTestimonialAction(id), "Testimonial deleted", () => setDeleting(false))}
      >
        <p className="text-left">The photo is deleted too. To take it off the website for now, hide it instead.</p>
      </ConfirmDialog>
    </div>
  );
}
