"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { routes } from "@/config/routes";
import { Alert, Button, Icon } from "@/components/ui";
import { cn } from "@/lib/cn";
import { submitSection, type SubmitSectionState } from "../actions/submit-section";
import { getQuestionnaire, type AnswerValue, type Answers } from "../questionnaire";
import { validateAnswers } from "../questionnaire/validate";
import { isVisible } from "../questionnaire/visibility";
import { QuestionField } from "./questions/question-field";

export const draftKey = (slug: string) => `caer-survey-draft:${slug}`;

/**
 * The two-part questionnaire for one section. Answers are kept in this
 * browser as a draft until they're submitted.
 */
export function SectionForm({ slug }: { slug: string }) {
  const questionnaire = getQuestionnaire(slug)!;
  const [part, setPart] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const [loaded, setLoaded] = useState(false);
  const [state, formAction, pending] = useActionState(submitSection, { status: "idle" } as SubmitSectionState);
  const topRef = useRef<HTMLDivElement>(null);

  // Restore a saved draft once, after mount (localStorage is browser-only).
  useEffect(() => {
    try {
      const saved = localStorage.getItem(draftKey(slug));
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from browser storage
      if (saved) setAnswers(JSON.parse(saved));
    } catch {}
    setLoaded(true);
  }, [slug]);

  useEffect(() => {
    if (loaded) localStorage.setItem(draftKey(slug), JSON.stringify(answers));
  }, [answers, loaded, slug]);

  // Server errors: jump to the part holding the first one.
  const [seenState, setSeenState] = useState(state);
  if (state !== seenState) {
    setSeenState(state);
    if (state.errors) {
      const first = Object.keys(state.errors)[0];
      const idx = questionnaire.parts.findIndex((p) => p.questions.some((q) => q.id === first));
      if (idx >= 0) setPart(idx);
    }
  }
  const errors = { ...state.errors, ...clientErrors };

  function change(id: string, value: AnswerValue) {
    setAnswers((prev) => ({ ...prev, [id]: value }));
    const base = id.replace(/_other$/, "");
    if (errors[base]) setClientErrors((prev) => ({ ...prev, [base]: "" }));
  }

  function focusFirstError(errs: Record<string, string>) {
    const first = Object.keys(errs)[0];
    requestAnimationFrame(() => {
      const el = document.getElementById(`q-${first}`);
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
      el?.querySelector<HTMLElement>("input, textarea")?.focus({ preventScroll: true });
    });
  }

  function next() {
    const result = validateAnswers(questionnaire, answers, [part]);
    if (!result.ok) {
      setClientErrors(result.errors);
      return focusFirstError(result.errors);
    }
    setClientErrors({});
    setPart(part + 1);
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth" }));
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    const result = validateAnswers(questionnaire, answers);
    if (!result.ok) {
      event.preventDefault();
      setClientErrors(result.errors);
      const first = Object.keys(result.errors)[0];
      const idx = questionnaire.parts.findIndex((p) => p.questions.some((q) => q.id === first));
      if (idx >= 0 && idx !== part) setPart(idx);
      focusFirstError(result.errors);
    }
  }

  const current = questionnaire.parts[part];
  const isLast = part === questionnaire.parts.length - 1;
  const visible = current.questions.filter((q) => isVisible(q, answers));

  return (
    <form action={formAction} onSubmit={onSubmit} noValidate className="flex flex-col gap-8">
      <input type="hidden" name="section" value={slug} />
      <input type="hidden" name="answers" value={JSON.stringify(answers)} />

      <div ref={topRef} className="flex scroll-mt-6 flex-col gap-3">
        <ol className="flex gap-2" aria-label="Progress">
          {questionnaire.parts.map((p, i) => (
            <li
              key={p.title}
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
          Part {part + 1} of {questionnaire.parts.length}
        </p>
        <h2 className="font-serif text-[28px] font-semibold leading-tight">{current.title}</h2>
        <p className="text-[15px] text-muted">
          Skip any question you prefer not to answer. Your answers are saved on this device as you go.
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

      <div className="flex flex-col gap-7 rounded-xl border border-line bg-white p-5 sm:p-8">
        {visible.map((q) => (
          <QuestionField key={q.id} question={q} answers={answers} error={errors[q.id] || undefined} onChange={change} />
        ))}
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
            {pending ? "Submitting…" : "Submit my answers"}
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
