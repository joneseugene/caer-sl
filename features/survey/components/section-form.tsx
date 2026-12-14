"use client";

import Link from "next/link";
import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import { routes } from "@/config/routes";
import { Alert, Button, Icon } from "@/components/ui";
import { useFreshOnReturn } from "@/hooks/use-fresh-on-return";
import { cn } from "@/lib/cn";
import { submitSection, type SubmitSectionState } from "../actions/submit-section";
import type { AnswerValue, Answers, SurveySection } from "../questionnaire";
import { validateAnswers } from "../questionnaire/validate";
import { fitAnswers, visibleQuestions, withPrefill } from "../questionnaire/visibility";
import { QuestionField } from "./questions/question-field";

export const draftKey = (slug: string) => `caer-survey-draft:${slug}`;

type SectionFormProps = {
  section: SurveySection;
  /** For admins trying a section out: nothing is saved or sent. */
  preview?: boolean;
  /** The email this person began with, for questions that start filled in with it. */
  email?: string;
};

/**
 * The section for one section, one part at a time. Answers are kept in
 * this browser as a draft until they're submitted.
 */
export function SectionForm(props: SectionFormProps) {
  // The next person on this device must not find the last person's answers.
  const visit = useFreshOnReturn();
  return <PartsForm key={visit} {...props} />;
}

function PartsForm({ section, preview = false, email }: SectionFormProps) {
  const { slug } = section;
  const [chosenPart, setPart] = useState(0);
  // There may be fewer parts than a moment ago, if an admin changed the section.
  const part = Math.min(chosenPart, section.parts.length - 1);
  const [draft, setAnswers] = useState<Answers>({});
  const typed = useMemo(() => fitAnswers(section, draft), [section, draft]);
  const answers = useMemo(() => withPrefill(section, typed, email), [section, typed, email]);
  const [checked, setChecked] = useState(false);
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const [loaded, setLoaded] = useState(false);
  const [state, formAction, pending] = useActionState(submitSection, { status: "idle" } as SubmitSectionState);
  const topRef = useRef<HTMLDivElement>(null);

  // Restore a saved draft once, after mount (localStorage is browser-only).
  useEffect(() => {
    if (preview) return;
    try {
      const saved = localStorage.getItem(draftKey(slug));
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from browser storage
      if (saved) setAnswers(JSON.parse(saved));
    } catch {}
    setLoaded(true);
  }, [slug, preview]);

  useEffect(() => {
    if (loaded) localStorage.setItem(draftKey(slug), JSON.stringify(typed));
  }, [typed, loaded, slug]);

  // Server errors: jump to the part holding the first one.
  const [seenState, setSeenState] = useState(state);
  if (state !== seenState) {
    setSeenState(state);
    if (state.errors) {
      const first = Object.keys(state.errors)[0];
      const idx = section.parts.findIndex((p) => p.questions.some((q) => q.id === first));
      if (idx >= 0) setPart(idx);
    }
  }
  const errors = { ...state.errors, ...clientErrors };

  function change(id: string, value: AnswerValue) {
    setAnswers((prev) => ({ ...prev, [id]: value }));
    const base = id.replace(/_other$/, "");
    setChecked(false);
    if (errors[base]) setClientErrors((prev) => ({ ...prev, [base]: "" }));
  }

  function focusFirstError(errs: Record<string, string>) {
    const first = Object.keys(errs)[0];
    requestAnimationFrame(() => {
      const el = document.getElementById(`q-${first}`);
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
      el?.querySelector<HTMLElement>("input, textarea, [role=combobox]")?.focus({ preventScroll: true });
    });
  }

  function next() {
    const result = validateAnswers(section, answers, [part]);
    if (!result.ok) {
      setClientErrors(result.errors);
      return focusFirstError(result.errors);
    }
    setClientErrors({});
    setPart(part + 1);
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth" }));
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    const result = validateAnswers(section, answers);
    if (!result.ok) {
      event.preventDefault();
      setClientErrors(result.errors);
      const first = Object.keys(result.errors)[0];
      const idx = section.parts.findIndex((p) => p.questions.some((q) => q.id === first));
      if (idx >= 0 && idx !== part) setPart(idx);
      focusFirstError(result.errors);
    } else if (preview) {
      event.preventDefault();
      setClientErrors({});
      setChecked(true);
    }
  }

  const current = section.parts[part];
  const isLast = part === section.parts.length - 1;
  const shown = new Set(visibleQuestions(section, answers));
  const visible = current.questions.filter((q) => shown.has(q));

  return (
    <form action={formAction} onSubmit={onSubmit} noValidate className="flex flex-col gap-8">
      <input type="hidden" name="section" value={slug} />
      <input type="hidden" name="answers" value={JSON.stringify(answers)} />

      <div ref={topRef} className="flex scroll-mt-6 flex-col gap-3">
        <ol className="flex gap-2" aria-label="Progress">
          {section.parts.map((p, i) => (
            <li
              key={p.id}
              aria-current={i === part ? "step" : undefined}
              className={cn("h-1.5 flex-1 rounded-full", i <= part ? "bg-yellow" : "bg-line")}
            >
              <span className="sr-only">
                Part {i + 1}: {p.title}
              </span>
            </li>
          ))}
        </ol>
        <p className="text-sm font-semibold text-muted">
          Part {part + 1} of {section.parts.length}
        </p>
        <h2 className="font-serif text-[28px] font-semibold leading-tight">{current.title}</h2>
        <p className="text-[15px] text-muted">
          {visible.some((q) => q.required) ? (
            <>
              Questions marked <span className="font-semibold text-danger">*</span> are required. You can skip the others.
            </>
          ) : (
            "Skip any question you prefer not to answer."
          )}
          {!preview && " Your answers are saved on this device as you go."}
        </p>
      </div>

      {state.message && (
        <Alert tone="error">
          {state.message}{" "}
          {state.code === "restart" && (
            <Link href={routes.surveyStart(slug)} className="font-semibold underline">
              Confirm your email
            </Link>
          )}
        </Alert>
      )}

      {checked && <Alert>These answers are valid. This is a preview, so nothing was sent.</Alert>}

      <div className="flex flex-col gap-7 rounded-xl border border-line bg-white p-5 sm:p-8">
        {visible.map((q) => (
          <QuestionField key={q.id} question={q} answers={answers} error={errors[q.id] || undefined} email={email} onChange={change} />
        ))}
        {visible.length === 0 && <p className="text-muted">Nothing to answer here, based on your earlier answers.</p>}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        {part > 0 ? (
          <Button variant="outline" size="lg" onClick={() => setPart(part - 1)}>
            <Icon name="arrowLeft" size={18} /> Back
          </Button>
        ) : (
          <span />
        )}
        {isLast ? (
          <Button key="submit" type="submit" size="lg" disabled={pending}>
            {preview ? "Check my answers" : pending ? "Submitting…" : "Submit my answers"}
          </Button>
        ) : (
          <Button key="next" size="lg" onClick={next}>
            Continue to part {part + 2} <Icon name="arrowRight" size={18} />
          </Button>
        )}
      </div>
    </form>
  );
}

/** Clears a section's saved draft once it has been submitted. */
export function ClearDraft({ slug }: { slug: string }) {
  useEffect(() => localStorage.removeItem(draftKey(slug)), [slug]);
  return null;
}
