"use client";

import { useState, useTransition } from "react";
import { Alert, Button, Dialog, Icon, TextArea, TextInput, useToast } from "@/components/ui";
import { routes } from "@/config/routes";
import { PhotoField, setPhoto, type PhotoValue } from "../shared/photo-field";
import { saveTeamMemberAction } from "./actions";

export type EditableTeamMember = { id: string; name: string; role: string; bio: string | null; url: string | null; hasPhoto: boolean; updatedAt: Date };
type Values = { name: string; role: string; bio: string; url: string; photo: PhotoValue };
type Problem = { message?: string; errors?: Partial<Record<string, string>> };

/** The button and form for a person on the team. Leave `person` out to add one. */
export function TeamDialog({ person }: { person?: EditableTeamMember }) {
  const toast = useToast();
  const [values, setValues] = useState<Values | null>(null);
  const [problem, setProblem] = useState<Problem>({});
  const [pending, startTransition] = useTransition();
  const close = () => setValues(null);
  const change = (patch: Partial<Values>) => setValues((v) => v && { ...v, ...patch });

  function open() {
    setProblem({});
    setValues({
      name: person?.name ?? "",
      role: person?.role ?? "",
      bio: person?.bio ?? "",
      url: person?.url ?? "",
      photo: { file: null, remove: false },
    });
  }

  function save() {
    if (!values) return;
    const form = new FormData();
    form.set("name", values.name);
    form.set("role", values.role);
    form.set("bio", values.bio);
    form.set("url", values.url);
    setPhoto(form, values.photo);
    startTransition(async () => {
      const result = await saveTeamMemberAction(person?.id ?? null, form);
      if (!result.ok) return setProblem(result);
      close();
      toast(person ? "Saved" : `${values.name.trim()} was added`);
    });
  }

  return (
    <>
      {person ? (
        <Button variant="ghost" size="icon" aria-label={`Edit ${person.name}`} onClick={open}>
          <Icon name="edit" size={18} />
        </Button>
      ) : (
        <Button variant="accent" size="sm" onClick={open}>
          <Icon name="plus" size={18} /> Add person
        </Button>
      )}
      <Dialog
        open={values !== null}
        onClose={close}
        placement="right"
        className="text-left"
        title={person ? "Edit person" : "Add a person"}
        footer={
          <>
            <Button variant="outline" size="sm" onClick={close}>
              Cancel
            </Button>
            <Button size="sm" disabled={pending} onClick={save}>
              {pending ? "Saving…" : person ? "Save" : "Add person"}
            </Button>
          </>
        }
      >
        {values && (
          <div className="flex flex-col gap-5">
            {problem.message && <Alert tone="error">{problem.message}</Alert>}
            <PhotoField
              name={values.name || "?"}
              saved={person?.hasPhoto ? routes.teamPhoto(person.id, +person.updatedAt) : null}
              value={values.photo}
              error={problem.errors?.photo}
              onChange={(photo, photoProblem) => {
                change({ photo });
                setProblem((p) => ({ ...p, errors: { ...p.errors, photo: photoProblem } }));
              }}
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
              label="Job title"
              required
              autoComplete="off"
              placeholder="e.g. Chief Executive Officer"
              value={values.role}
              error={problem.errors?.role}
              onChange={(e) => change({ role: e.target.value })}
            />
            <TextArea
              label="About them (optional)"
              rows={5}
              hint="A few lines about their work and background."
              value={values.bio}
              error={problem.errors?.bio}
              onChange={(e) => change({ bio: e.target.value })}
            />
            <TextInput
              label="Profile link (optional)"
              type="url"
              autoComplete="off"
              placeholder="e.g. www.linkedin.com/in/…"
              value={values.url}
              error={problem.errors?.url}
              onChange={(e) => change({ url: e.target.value })}
            />
          </div>
        )}
      </Dialog>
    </>
  );
}
