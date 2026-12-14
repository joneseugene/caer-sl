"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { Alert, Button, ButtonLink, Card, FieldError, SelectInput, Switch, TextArea, TextInput, useToast } from "@/components/ui";
import { routes } from "@/config/routes";
import { useFreshOnReturn } from "@/hooks/use-fresh-on-return";
import { questionRoles, questionTypes, type Option, type SurveySection } from "@/features/survey/questionnaire";
import { dependentsOf } from "@/features/survey/questionnaire/rules";
import { cn } from "@/lib/cn";
import { saveQuestionAction } from "../actions";
import { checkDraft, type DraftErrors, type QuestionDraft, type SettingsDraft } from "../draft";
import { questionTypeInfo, roleNames } from "../question-types";
import { ConditionFields } from "./condition-fields";
import { QuestionPreview } from "./question-preview";
import { TypeSettings } from "./type-settings";

/** What every group of fields in the editor gets. */
export type EditorProps = {
  draft: QuestionDraft;
  errors: Partial<DraftErrors>;
  change: (patch: Partial<QuestionDraft>) => void;
  changeSettings: (patch: Partial<SettingsDraft>) => void;
  section: SurveySection;
  /** Null while adding a question. */
  questionKey: string | null;
  /** How many people have answered. Some things can't change after that. */
  answers: number;
};

type QuestionEditorProps = {
  section: SurveySection;
  questionKey: string | null;
  initial: QuestionDraft;
  answers: number;
  /** For the preview. */
  universities: readonly Option[];
};

const shorten = (text: string) => (text.length > 70 ? `${text.slice(0, 67)}…` : text);

/** Adds or edits a question, with a working preview beside the form. */
export function QuestionEditor(props: QuestionEditorProps) {
  const visit = useFreshOnReturn();
  // Also starts again when the saved question is different from last time.
  return <EditorForm key={`${visit}:${JSON.stringify(props.initial)}`} {...props} />;
}

function EditorForm({ section, questionKey, initial, answers, universities }: QuestionEditorProps) {
  const router = useRouter();
  const toast = useToast();
  const form = useRef<HTMLFormElement>(null);
  const [draft, setDraft] = useState(initial);
  const [errors, setErrors] = useState<Partial<DraftErrors>>({});
  const [message, setMessage] = useState<string>();
  const [changed, setChanged] = useState(false);
  const [pending, startTransition] = useTransition();

  // Warn before a refresh or closed tab throws work away.
  useEffect(() => {
    if (!changed) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [changed]);

  // Bring the first problem into view.
  useEffect(() => {
    if (!message) return;
    const first = form.current?.querySelector<HTMLElement>("[aria-invalid=true], [data-error]") ?? form.current;
    first?.scrollIntoView({ block: first === form.current ? "start" : "center" });
    first?.focus({ preventScroll: true });
  }, [message, errors]);

  function change(patch: Partial<QuestionDraft>) {
    setChanged(true);
    setDraft((d) => ({ ...d, ...patch }));
  }
  function changeSettings(patch: Partial<SettingsDraft>) {
    setChanged(true);
    setDraft((d) => ({ ...d, settings: { ...d.settings, ...patch } }));
  }

  function fail(text: string, fieldErrors: Partial<DraftErrors> = {}) {
    setMessage(text);
    setErrors(fieldErrors);
  }

  function save() {
    const checked = checkDraft(draft);
    if (checked.errors) return fail("Check the marked fields.", checked.errors);
    startTransition(async () => {
      const result = await saveQuestionAction(section.slug, questionKey, checked.draft);
      if (!result.ok) return fail(result.message, result.errors);
      setChanged(false);
      toast(questionKey ? `${checked.draft.number} saved` : `${checked.draft.number} added`);
      router.push(routes.admin.section(section.slug));
    });
  }

  const group: EditorProps = { draft, errors, change, changeSettings, section, questionKey, answers };
  const part = section.parts.find((p) => p.id === draft.partId) ?? section.parts[0];
  const neighbours = part.questions.filter((q) => q.id !== questionKey);
  const followUps = questionKey ? dependentsOf(section, questionKey) : [];

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,28rem)]">
      <form
        ref={form}
        tabIndex={-1}
        noValidate
        className="flex min-w-0 scroll-mt-20 flex-col gap-4 outline-none"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        {message && <Alert tone="error">{message}</Alert>}
        {followUps.length > 0 && (
          <p className="rounded-lg bg-yellow-soft px-4 py-3 text-[15px]">
            {followUps.length === 1 ? "One question depends" : `${followUps.length} questions depend`} on this one:{" "}
            {followUps.map((q) => `“${q.label}”`).join(", ")}.
          </p>
        )}

        <Group title="Question">
          <div className="grid gap-4 sm:grid-cols-[7rem_1fr]">
            <TextInput
              label="Number"
              required
              value={draft.number}
              error={errors.number}
              maxLength={12}
              onChange={(e) => change({ number: e.target.value })}
            />
            <TextArea label="Question" required value={draft.label} error={errors.label} onChange={(e) => change({ label: e.target.value })} />
          </div>
          <TextInput
            label="Help text (optional)"
            hint="A short note shown under the question."
            value={draft.help}
            error={errors.help}
            onChange={(e) => change({ help: e.target.value })}
          />
          <Switch
            label="Required"
            hint={
              draft.showIfQuestion || draft.unlessAnswered
                ? "Only for people who are asked it. Nobody is held up by a question they don't see."
                : "People can't continue until they answer it."
            }
            checked={draft.required}
            onChange={(required) => change({ required })}
          />
        </Group>

        <Group title="Type of answer" error={errors.type}>
          {answers > 0 && (
            <p className="text-sm text-muted">
              {answers.toLocaleString("en-GB")} {answers === 1 ? "person has" : "people have"} answered this, so its type is fixed. To
              change it, deactivate this question and add a new one.
            </p>
          )}
          <div className="grid gap-2 sm:grid-cols-2">
            {questionTypes.map((type) => {
              const on = draft.type === type;
              return (
                <label
                  key={type}
                  className={cn(
                    "flex items-start gap-3 rounded-lg border px-3.5 py-2.5",
                    on ? "border-blue bg-blue-soft" : "border-line",
                    answers === 0 ? "cursor-pointer hover:border-line-input" : !on && "opacity-50",
                  )}
                >
                  <input
                    type="radio"
                    name="type"
                    checked={on}
                    disabled={answers > 0}
                    onChange={() => change({ type })}
                    className="mt-1 size-4 shrink-0 accent-blue"
                  />
                  <span>
                    <span className="block text-[15px] font-medium">{questionTypeInfo[type].name}</span>
                    <span className="block text-[13px] text-muted">{questionTypeInfo[type].description}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </Group>

        <TypeSettings {...group} />

        <Group title="Who is asked">
          <ConditionFields {...group} />
        </Group>

        <Group title="Place and reports">
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectInput
              label="Part"
              value={draft.partId}
              error={errors.partId}
              options={section.parts.map((p, i) => ({ value: p.id, label: `Part ${i + 1}: ${p.title}` }))}
              onChange={(e) => {
                const next = section.parts.find((p) => p.id === e.target.value)!;
                change({ partId: next.id, after: next.questions.filter((q) => q.id !== questionKey).at(-1)?.id ?? "" });
              }}
            />
            <SelectInput
              label="Comes after"
              value={draft.after}
              options={[
                { value: "", label: "Start of the part" },
                ...neighbours.map((q) => ({ value: q.id, label: `${q.number} ${shorten(q.label)}` })),
              ]}
              onChange={(e) => change({ after: e.target.value })}
            />
          </div>
          <SelectInput
            label="Use the answer in reports as"
            hint="Lets the admin area filter responses by region and show who responded."
            value={draft.role}
            error={errors.role}
            options={[{ value: "", label: "Nothing special" }, ...questionRoles.map((r) => ({ value: r, label: roleNames[r] }))]}
            onChange={(e) => change({ role: e.target.value as QuestionDraft["role"] })}
          />
          <Switch
            label="Active"
            hint="Turn this off to hide the question without losing its answers."
            checked={draft.active}
            onChange={(active) => change({ active })}
          />
        </Group>

        <div className="sticky bottom-0 -mx-1 flex justify-end gap-2 border-t border-line bg-surface px-1 py-3">
          <ButtonLink href={routes.admin.section(section.slug)} variant="outline" size="sm" className="bg-white">
            Cancel
          </ButtonLink>
          <Button type="submit" size="sm" disabled={pending}>
            {pending ? "Saving…" : questionKey ? "Save question" : "Add question"}
          </Button>
        </div>
      </form>
      <QuestionPreview draft={draft} section={section} questionKey={questionKey} universities={universities} />
    </div>
  );
}

export function Group({ title, error, children }: { title: string; error?: string; children: ReactNode }) {
  return (
    <Card padding="md" data-error={error ? "" : undefined}>
      <fieldset className="flex min-w-0 flex-col gap-4">
        <legend className="mb-4 text-base font-semibold">{title}</legend>
        <FieldError message={error} />
        {children}
      </fieldset>
    </Card>
  );
}
