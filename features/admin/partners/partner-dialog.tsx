"use client";

import { useState, useTransition } from "react";
import { Alert, Button, Dialog, Icon, TextInput, useToast } from "@/components/ui";
import { PartnerLogo } from "@/features/partners/partner-logo";
import { savePartnerAction } from "./actions";
import { LogoInput } from "./logo-input";

export type EditablePartner = { id: string; name: string; url: string | null; updatedAt: Date };
type Values = { name: string; url: string; logo: File | null };
type Problem = { message?: string; errors?: Partial<Record<string, string>> };

/** The button and form for a partner. Leave `partner` out to add one. */
export function PartnerDialog({ partner }: { partner?: EditablePartner }) {
  const toast = useToast();
  const [values, setValues] = useState<Values | null>(null);
  const [problem, setProblem] = useState<Problem>({});
  const [pending, startTransition] = useTransition();
  const close = () => setValues(null);
  const change = (patch: Partial<Values>) => setValues((v) => v && { ...v, ...patch });

  function open() {
    setProblem({});
    setValues({ name: partner?.name ?? "", url: partner?.url ?? "", logo: null });
  }

  function save() {
    if (!values) return;
    const form = new FormData();
    form.set("name", values.name);
    form.set("url", values.url);
    if (values.logo) form.set("logo", values.logo);
    startTransition(async () => {
      const result = await savePartnerAction(partner?.id ?? null, form);
      if (!result.ok) return setProblem(result);
      close();
      toast(partner ? "Partner saved" : "Partner added");
    });
  }

  return (
    <>
      {partner ? (
        <Button variant="ghost" size="icon" aria-label={`Edit ${partner.name}`} onClick={open}>
          <Icon name="edit" size={18} />
        </Button>
      ) : (
        <Button variant="accent" size="sm" onClick={open}>
          <Icon name="plus" size={18} /> Add partner
        </Button>
      )}
      <Dialog
        open={values !== null}
        onClose={close}
        placement="right"
        className="text-left"
        title={partner ? "Edit partner" : "Add a partner"}
        footer={
          <>
            <Button variant="outline" size="sm" onClick={close}>
              Cancel
            </Button>
            <Button size="sm" disabled={pending} onClick={save}>
              {pending ? "Saving…" : partner ? "Save" : "Add partner"}
            </Button>
          </>
        }
      >
        {values && (
          <div className="flex flex-col gap-5">
            {problem.message && <Alert tone="error">{problem.message}</Alert>}
            <LogoInput
              file={values.logo}
              current={partner && <PartnerLogo partner={partner} className="h-20 w-48 max-w-full" />}
              error={problem.errors?.logo}
              onChange={(logo, logoProblem) => {
                change({ logo });
                setProblem((p) => ({ ...p, errors: { ...p.errors, logo: logoProblem } }));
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
              label="Website (optional)"
              type="url"
              autoComplete="off"
              placeholder="e.g. www.example.org"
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
