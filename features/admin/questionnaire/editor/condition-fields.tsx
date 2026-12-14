"use client";

import { FieldError, SelectInput } from "@/components/ui";
import type { Question, SurveySection } from "@/features/survey/questionnaire";
import { canDecide, conditionChoices } from "@/features/survey/questionnaire/rules";
import type { EditorProps } from "./question-editor";

/** Questions that come before this one's chosen place. Only those can decide whether it is asked. */
function questionsBefore(section: SurveySection, partId: string, after: string, key: string | null): Question[] {
  const before: Question[] = [];
  for (const part of section.parts) {
    const questions = part.questions.filter((q) => q.id !== key);
    if (part.id === partId) {
      const last = questions.findIndex((q) => q.id === after);
      return [...before, ...questions.slice(0, last + 1)];
    }
    before.push(...questions);
  }
  return before;
}

/** Ask everyone, or only people who gave a certain answer earlier. */
export function ConditionFields({ draft, errors, change, section, questionKey }: EditorProps) {
  const candidates = questionsBefore(section, draft.partId, draft.after, questionKey).filter(
    (q) => canDecide(q) && (q.active || q.id === draft.showIfQuestion),
  );
  const parent = candidates.find((q) => q.id === draft.showIfQuestion);
  const depends = draft.showIfQuestion !== "";
  const choices = parent ? conditionChoices(parent) : [];
  const toggle = (value: string, on: boolean) =>
    change({
      showIfValues: choices.map((c) => c.value).filter((v) => (v === value ? on : draft.showIfValues.includes(v))),
    });

  return (
    <>
      <div className="flex flex-col gap-1">
        <Choice label="Everyone in this section" checked={!depends} onChange={() => change({ showIfQuestion: "", showIfValues: [] })} />
        <Choice
          label="Only people who gave a certain answer"
          note={candidates.length === 0 ? "There's no choice or rating question before this one." : undefined}
          disabled={candidates.length === 0 && !depends}
          checked={depends}
          onChange={() => change({ showIfQuestion: candidates.at(-1)!.id, showIfValues: [] })}
        />
      </div>
      {depends && (
        <div className="flex flex-col gap-4 border-l-3 border-yellow pl-4">
          <SelectInput
            label="Depends on"
            value={parent?.id ?? ""}
            error={
              parent ? undefined : "The question it depends on has to come before this one. Choose another, or change this question's place."
            }
            options={[
              ...(parent ? [] : [{ value: "", label: "Choose a question" }]),
              ...candidates.map((q) => ({ value: q.id, label: `${q.number} ${q.label}` })),
            ]}
            onChange={(e) => e.target.value && change({ showIfQuestion: e.target.value, showIfValues: [] })}
          />
          {parent && (
            <fieldset data-error={errors.showIf ? "" : undefined}>
              <legend className="mb-1 text-sm font-semibold">Ask this when the answer is</legend>
              {choices.map((c) => (
                <label key={c.value} className="flex min-h-10 cursor-pointer items-center gap-3 rounded-md px-2 text-[15px] hover:bg-surface">
                  <input
                    type="checkbox"
                    className="size-4.5 shrink-0 accent-blue"
                    checked={draft.showIfValues.includes(c.value)}
                    onChange={(e) => toggle(c.value, e.target.checked)}
                  />
                  {c.label}
                </label>
              ))}
              <FieldError message={errors.showIf} />
            </fieldset>
          )}
        </div>
      )}
    </>
  );
}

type ChoiceProps = { label: string; note?: string; checked: boolean; disabled?: boolean; onChange: () => void };

function Choice({ label, note, checked, disabled, onChange }: ChoiceProps) {
  return (
    <label className={`flex min-h-10 items-center gap-3 text-[15px] ${disabled ? "cursor-not-allowed text-muted" : "cursor-pointer"}`}>
      <input type="radio" name="condition" checked={checked} disabled={disabled} onChange={onChange} className="size-4.5 shrink-0 accent-blue" />
      <span>
        {label}
        {note && <span className="block text-[13px] text-muted">{note}</span>}
      </span>
    </label>
  );
}
