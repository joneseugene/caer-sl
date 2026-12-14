"use client";

import { FieldError, SelectInput, TextInput } from "@/components/ui";
import type { ConditionTest, Question, SurveySection } from "@/features/survey/questionnaire";
import { conditionChoices, needsNumber, testsFor } from "@/features/survey/questionnaire/conditions";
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

function testLabel(test: ConditionTest, parent: Question, limit?: Question): string {
  const subject = parent.type === "table" ? "The total of the table" : "The number";
  switch (test) {
    case "oneOf":
      return "One of these answers";
    case "answered":
      return "Any answer at all";
    case "anyZero":
      return "Any figure in the table is 0";
    case "belowLimit":
      return `The number is less than the answer to ${limit ? `${limit.number} “${limit.label}”` : "its limit"}`;
    case "equal":
      return `${subject} is exactly…`;
    default:
      return `${subject} is ${test} than…`;
  }
}

const toChoice = (q: Question) => ({ value: q.id, label: `${q.number} ${q.label}` });

/** Ask everyone, or only people whose earlier answer makes the question relevant. */
export function ConditionFields({ draft, errors, change, section, questionKey }: EditorProps) {
  const before = questionsBefore(section, draft.partId, draft.after, questionKey);
  const usable = (chosen: string) => before.filter((q) => q.active || q.id === chosen);
  const candidates = usable(draft.showIfQuestion);
  const parent = candidates.find((q) => q.id === draft.showIfQuestion);
  const depends = draft.showIfQuestion !== "";
  const tests = parent ? testsFor(parent) : [];
  const limit = parent?.type === "number" ? before.find((q) => q.id === parent.atMost?.question) : undefined;
  const choices = parent ? conditionChoices(parent) : [];
  const toggle = (value: string, on: boolean) =>
    change({
      showIfValues: choices.map((c) => c.value).filter((v) => (v === value ? on : draft.showIfValues.includes(v))),
    });
  const dependOn = (q: Question) => change({ showIfQuestion: q.id, showIfTest: testsFor(q)[0], showIfValues: [] });

  const skippable = usable(draft.unlessAnswered);
  const known = skippable.some((q) => q.id === draft.unlessAnswered);

  return (
    <>
      <div className="flex flex-col gap-1">
        <Choice
          label="Everyone in this section"
          checked={!depends}
          onChange={() => change({ showIfQuestion: "", showIfTest: "oneOf", showIfValues: [] })}
        />
        <Choice
          label="Only people who gave a certain answer"
          note={candidates.length === 0 ? "There's no question before this one." : undefined}
          disabled={candidates.length === 0 && !depends}
          checked={depends}
          onChange={() => dependOn(candidates.findLast((q) => conditionChoices(q).length > 0) ?? candidates.at(-1)!)}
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
            options={[...(parent ? [] : [{ value: "", label: "Choose a question" }]), ...candidates.map(toChoice)]}
            onChange={(e) => {
              const next = candidates.find((q) => q.id === e.target.value);
              if (next) dependOn(next);
            }}
          />
          {parent && (
            <SelectInput
              label="Ask this when the answer is"
              value={tests.includes(draft.showIfTest) ? draft.showIfTest : ""}
              error={tests.includes(draft.showIfTest) ? undefined : "Choose again. This question's type has changed."}
              options={tests.map((test) => ({ value: test, label: testLabel(test, parent, limit) }))}
              onChange={(e) => change({ showIfTest: e.target.value as ConditionTest, showIfValues: [] })}
            />
          )}
          {parent && needsNumber(draft.showIfTest) && (
            <TextInput
              label="Number"
              required
              inputMode="decimal"
              className="sm:w-56"
              value={draft.showIfValues[0] ?? ""}
              error={errors.showIf}
              onChange={(e) => change({ showIfValues: [e.target.value] })}
            />
          )}
          {parent && draft.showIfTest === "oneOf" && (
            <fieldset data-error={errors.showIf ? "" : undefined}>
              <legend className="sr-only">Answers that show this question</legend>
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
      {(skippable.length > 0 || draft.unlessAnswered) && (
        <SelectInput
          label="Skip it if they already answered"
          hint="For something they may have told you earlier, like a phone number."
          value={draft.unlessAnswered}
          error={draft.unlessAnswered && !known ? "That question has to come before this one. Choose another, or “Never skip it”." : undefined}
          options={[{ value: "", label: "Never skip it" }, ...skippable.map(toChoice)]}
          onChange={(e) => change({ unlessAnswered: e.target.value })}
        />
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
