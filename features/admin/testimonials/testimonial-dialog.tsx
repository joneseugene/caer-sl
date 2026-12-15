"use client";

import { useState, useTransition } from "react";
import { Alert, Button, Dialog, Icon, TextArea, TextInput, useToast } from "@/components/ui";
import { routes } from "@/config/routes";
import { PhotoField, setPhoto, type PhotoValue } from "../shared/photo-field";
import { saveTestimonialAction } from "./actions";

export type EditableTestimonial = { id: string; quote: string; name: string; role: string | null; hasPhoto: boolean; updatedAt: Date };
type Values = { quote: string; name: string; role: string; photo: PhotoValue };
type Problem = { message?: string; errors?: Partial<Record<string, string>> };

/** The button and form for a testimonial. Leave `testimonial` out to add one. */
export function TestimonialDialog({ testimonial }: { testimonial?: EditableTestimonial }) {
  const toast = useToast();
  const [values, setValues] = useState<Values | null>(null);
  const [problem, setProblem] = useState<Problem>({});
  const [pending, startTransition] = useTransition();
  const close = () => setValues(null);
  const change = (patch: Partial<Values>) => setValues((v) => v && { ...v, ...patch });

  function open() {
    setProblem({});
    setValues({
      quote: testimonial?.quote ?? "",
      name: testimonial?.name ?? "",
      role: testimonial?.role ?? "",
      photo: { file: null, remove: false },
    });
  }

  function save() {
    if (!values) return;
    const form = new FormData();
    form.set("quote", values.quote);
    form.set("name", values.name);
    form.set("role", values.role);
    setPhoto(form, values.photo);
    startTransition(async () => {
      const result = await saveTestimonialAction(testimonial?.id ?? null, form);
      if (!result.ok) return setProblem(result);
      close();
      toast(testimonial ? "Testimonial saved" : "Testimonial added");
    });
  }

  return (
    <>
      {testimonial ? (
        <Button variant="ghost" size="icon" aria-label={`Edit ${testimonial.name}'s testimonial`} onClick={open}>
          <Icon name="edit" size={18} />
        </Button>
      ) : (
        <Button variant="accent" size="sm" onClick={open}>
          <Icon name="plus" size={18} /> Add testimonial
        </Button>
      )}
      <Dialog
        open={values !== null}
        onClose={close}
        placement="right"
        className="text-left"
        title={testimonial ? "Edit testimonial" : "Add a testimonial"}
        footer={
          <>
            <Button variant="outline" size="sm" onClick={close}>
              Cancel
            </Button>
            <Button size="sm" disabled={pending} onClick={save}>
              {pending ? "Saving…" : testimonial ? "Save" : "Add testimonial"}
            </Button>
          </>
        }
      >
        {values && (
          <div className="flex flex-col gap-5">
            {problem.message && <Alert tone="error">{problem.message}</Alert>}
            <TextArea
              label="What they said"
              required
              rows={5}
              hint="Their own words. Ask them first."
              value={values.quote}
              error={problem.errors?.quote}
              onChange={(e) => change({ quote: e.target.value })}
            />
            <TextInput
              label="Name"
              required
              autoComplete="off"
              value={values.name}
              error={problem.errors?.name}
              onChange={(e) => change({ name: e.target.value })}
            />
            <TextInput
              label="Who they are (optional)"
              autoComplete="off"
              placeholder="e.g. Graduate, Njala University"
              value={values.role}
              error={problem.errors?.role}
              onChange={(e) => change({ role: e.target.value })}
            />
            <PhotoField
              name={values.name || "?"}
              saved={testimonial?.hasPhoto ? routes.testimonialPhoto(testimonial.id, +testimonial.updatedAt) : null}
              value={values.photo}
              error={problem.errors?.photo}
              onChange={(photo, photoProblem) => {
                change({ photo });
                setProblem((p) => ({ ...p, errors: { ...p.errors, photo: photoProblem } }));
              }}
            />
          </div>
        )}
      </Dialog>
    </>
  );
}
