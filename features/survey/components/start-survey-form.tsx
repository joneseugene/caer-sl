"use client";

import { useActionState, useState } from "react";
import { Alert, Button, Checkbox, Field, FieldError, Icon } from "@/components/ui";
import { useFormValidation } from "@/hooks/use-form-validation";
import { cn } from "@/lib/cn";
import { initialFormState, type FormState } from "@/lib/form";
import { startSurvey } from "../actions/start-survey";
import { consentStatement, getSection, surveySections } from "../data/sections";
import { startSurveySchema, type StartSurveyField } from "../schemas/start-survey";

/** Step 1 "Who are you?", then step 2 tailored to the choice: consent, email, begin. */
export function StartSurveyForm({ initialSection }: { initialSection?: string } = {}) {
  const [state, formAction, pending] = useActionState(
    startSurvey,
    initialFormState as FormState<StartSurveyField>,
  );
  const { errors, onSubmit, clearError } = useFormValidation(startSurveySchema, state);
  const [picked, setPicked] = useState<string>(state.values?.section ?? (getSection(initialSection ?? "") ? initialSection! : ""));
  const section = getSection(picked);

  return (
    <form action={formAction} onSubmit={onSubmit} noValidate className="flex flex-col gap-12">
      <fieldset className="flex flex-col gap-4.5">
        <legend className="mb-4.5 text-xl font-bold">
          <span className="text-brand-green">1.</span> Who are you?
        </legend>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-3">
          {surveySections.map((s) => {
            const on = picked === s.slug;
            return (
              <label
                key={s.slug}
                className={cn(
                  "flex min-h-21 cursor-pointer items-center gap-3.5 rounded-xl border-2 px-4.5 py-4 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-yellow",
                  on ? "border-brand-green bg-green-soft" : "border-line bg-white hover:border-line-strong",
                )}
              >
                <input
                  type="radio"
                  name="section"
                  value={s.slug}
                  checked={on}
                  onChange={() => {
                    setPicked(s.slug);
                    clearError("section");
                  }}
                  className="sr-only"
                />
                <Icon name={s.icon} size={26} className="shrink-0 text-brand-green" />
                <span className="flex flex-col">
                  <strong>{s.choice}</strong>
                  <span className="text-sm text-muted">{s.examples}</span>
                </span>
                {on && <Icon name="check" size={20} className="ml-auto shrink-0 text-brand-green" />}
              </label>
            );
          })}
        </div>
        <FieldError message={errors.section} />
        <p className="text-sm text-muted">More than one? Complete each one separately.</p>
      </fieldset>

      <section aria-labelledby="begin-heading" className="flex flex-col gap-4.5">
        <h2 id="begin-heading" className="text-xl font-bold">
          <span className="text-brand-green">2.</span> Agree and begin
        </h2>

        {!section ? (
          <p className="rounded-xl border border-dashed border-line-strong p-6 text-muted">
            Choose who you are above and this part will be set up for you.
          </p>
        ) : (
          <div className="flex flex-col gap-5.5 rounded-xl border border-line p-7">
            <div className="flex flex-col gap-1.5">
              <p className="font-serif text-[26px] font-semibold">{section.greeting}</p>
              <p className="text-muted">{section.why}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <InfoTile icon="clipboard" title="Have ready" body={section.haveReady} />
              <InfoTile icon="lock" title="Your privacy" body={section.privacy} />
            </div>

            <details className="text-[15px] text-muted">
              <summary className="cursor-pointer py-1 font-semibold text-brand-green">
                Read the full consent statement
              </summary>
              <p className="mt-2.5 leading-relaxed">{consentStatement}</p>
            </details>

            <Checkbox
              name="consent"
              label="I have read the statement and I agree to take part."
              error={errors.consent}
              onChange={() => clearError("consent")}
            />

            <div className="flex flex-wrap items-start gap-3">
              <Field
                className="flex-[1_1_300px]"
                label="Your email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="name@example.com"
                defaultValue={state.values?.email}
                error={errors.email}
                hint="Only used so each email answers once. Never published."
                onChange={() => clearError("email")}
              />
              <Button type="submit" size="lg" disabled={pending} className="mt-7.5">
                {pending ? "Checking…" : "Begin"}
              </Button>
            </div>

            {state.status === "error" && state.message && <Alert tone="error">{state.message}</Alert>}
          </div>
        )}
      </section>
    </form>
  );
}

function InfoTile({ icon, title, body }: { icon: "clipboard" | "lock"; title: string; body: string }) {
  return (
    <div className="flex flex-[1_1_260px] items-start gap-3 rounded-lg bg-surface px-4 py-3.5 text-[15px]">
      <Icon name={icon} size={22} className="mt-0.5 shrink-0 text-brand-green" />
      <span>
        <strong className="block">{title}</strong>
        {body}
      </span>
    </div>
  );
}
