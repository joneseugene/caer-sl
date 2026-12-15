"use client";

import { useActionState, useState } from "react";
import { Alert, Button, Field, FieldError, Icon, RequiredMark } from "@/components/ui";
import { useFormValidation } from "@/hooks/use-form-validation";
import { cn } from "@/lib/cn";
import { initialFormState, type FormState } from "@/lib/form";
import { sendContactMessage } from "./actions/send-message";
import { contactSchema, contactTopics, MAX_MESSAGE_CHARS, type ContactField } from "./contact-schema";

const boxClass = "rounded-md border bg-white px-3.5 text-base text-navy placeholder:text-muted/70";

/** `thanks` shows once the message is sent. */
export function ContactForm({ thanks }: { thanks: string }) {
  // A new key empties the form for another message.
  const [round, setRound] = useState(0);
  return <Form key={round} thanks={thanks} onAnother={() => setRound((n) => n + 1)} />;
}

function Form({ thanks, onAnother }: { thanks: string; onAnother: () => void }) {
  const [state, formAction, pending] = useActionState(sendContactMessage, initialFormState as FormState<ContactField>);
  const { errors, onSubmit, clearError } = useFormValidation(contactSchema, state);
  const values = state.values ?? {};

  if (state.status === "success") {
    return (
      <div role="status" className="flex flex-col items-start gap-4 rounded-xl border border-line bg-blue-soft p-6">
        <span className="flex size-12 items-center justify-center rounded-full bg-blue text-white">
          <Icon name="check" />
        </span>
        <p className="text-lg font-semibold">{thanks}</p>
        <Button variant="outline" onClick={onAnother}>
          Send another message
        </Button>
      </div>
    );
  }

  const describe = (field: ContactField) => (errors[field] ? `${field}-error` : undefined);

  return (
    <form action={formAction} onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      {state.message && <Alert tone="error">{state.message}</Alert>}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="Your name"
          name="name"
          required
          autoComplete="name"
          defaultValue={values.name}
          error={errors.name}
          onChange={() => clearError("name")}
        />
        <Field
          label="Your email"
          name="email"
          type="email"
          required
          autoComplete="email"
          defaultValue={values.email}
          error={errors.email}
          hint="We'll reply to this address."
          onChange={() => clearError("email")}
        />
      </div>
      <Field
        label="Organisation (optional)"
        name="organisation"
        autoComplete="organization"
        defaultValue={values.organisation}
        error={errors.organisation}
        onChange={() => clearError("organisation")}
      />
      <div className="flex flex-col gap-1.5">
        <label htmlFor="topic" className="text-[15px] font-semibold text-navy">
          What is it about?
          <RequiredMark />
        </label>
        <select
          id="topic"
          name="topic"
          required
          defaultValue={values.topic ?? ""}
          aria-invalid={errors.topic ? true : undefined}
          aria-describedby={describe("topic")}
          onChange={() => clearError("topic")}
          className={cn(boxClass, "h-12", errors.topic ? "border-danger" : "border-line-input")}
        >
          <option value="" disabled>
            Choose one
          </option>
          {contactTopics.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
        <FieldError id="topic-error" message={errors.topic} />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="message" className="text-[15px] font-semibold text-navy">
          Your message
          <RequiredMark />
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={7}
          maxLength={MAX_MESSAGE_CHARS}
          defaultValue={values.message}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={describe("message")}
          onChange={() => clearError("message")}
          className={cn(boxClass, "py-3", errors.message ? "border-danger" : "border-line-input")}
        />
        <FieldError id="message-error" message={errors.message} />
      </div>
      {/* For bots only: people never see it, so a value means a bot sent the form. */}
      <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <Button type="submit" size="lg" disabled={pending} className="self-start">
        {pending ? "Sending…" : "Send message"}
        {!pending && <Icon name="arrowRight" size={18} />}
      </Button>
    </form>
  );
}
