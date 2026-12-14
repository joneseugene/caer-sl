"use client";

import { FieldError, RequiredMark } from "@/components/ui";
import { cn } from "@/lib/cn";
import { otherKey, type AnswerValue, type Answers, type Question } from "../../questionnaire";
import { MultiChoice, SingleChoice } from "./choice-question";
import { Rating, RatingGrid } from "./rating-question";
import { TableInput } from "./table-question";
import { inputClass } from "./shared";

type Props = {
  question: Question;
  answers: Answers;
  error?: string;
  /** The email this person began with. */
  email?: string;
  onChange: (id: string, value: AnswerValue) => void;
};

/** Draws any question type with its number, label, help and error. */
export function QuestionField({ question: q, answers, error, email, onChange }: Props) {
  const value = answers[q.id];
  const set = (v: AnswerValue) => onChange(q.id, v);
  const labelId = `${q.id}-label`;
  const isGroup = q.type !== "text" && q.type !== "number" && !(q.type === "single" && q.list);
  const Wrapper = isGroup ? "fieldset" : "div";

  return (
    <Wrapper
      id={`q-${q.id}`}
      className={cn(
        "flex min-w-0 scroll-mt-24 flex-col gap-3",
        // A follow-up sits under the answer that opened it.
        q.showIf
          ? "border-l-3 border-yellow pl-4 sm:ml-2 sm:pl-5"
          : "border-t border-line pt-7 first:border-0 first:pt-0",
      )}
      aria-describedby={error ? `${q.id}-error` : undefined}
    >
      {(() => {
        const Label = isGroup ? "legend" : "label";
        return (
          <Label id={labelId} htmlFor={isGroup ? undefined : q.id} className={cn("flex items-start gap-3 text-[17px] font-semibold leading-snug",
              // Floated, or browsers draw a legend on top of the divider line.
              isGroup && "float-left",
            )}>
            <span className="mt-0.5 shrink-0 rounded bg-surface px-1.5 py-0.5 text-xs font-bold text-muted">
              {q.number}
            </span>
            <span>
              {q.label}
              {q.required && <RequiredMark spoken />}
            </span>
          </Label>
        );
      })()}
      {q.help && <p className="-mt-1 text-sm text-muted">{q.help}</p>}

      {q.type === "text" &&
        (q.multiline ? (
          <textarea
            id={q.id}
            rows={3}
            aria-invalid={!!error || undefined}
            className={cn(inputClass, "h-auto py-3")}
            value={typeof value === "string" ? value : ""}
            onChange={(e) => set(e.target.value)}
          />
        ) : (
          <input
            id={q.id}
            type={q.inputType === "contact" ? "text" : (q.inputType ?? "text")}
            placeholder={q.placeholder}
            aria-invalid={!!error || undefined}
            className={cn(inputClass, "max-w-xl")}
            value={typeof value === "string" ? value : ""}
            onChange={(e) => set(e.target.value)}
          />
        ))}

      {q.type === "text" && q.prefill === "email" && email && value === email && (
        <p className="-mt-1 text-sm text-muted">This is the email you started with. Change it if you prefer.</p>
      )}

      {q.type === "number" && (
        <div className="flex items-center gap-2.5">
          <input
            id={q.id}
            inputMode={q.decimal ? "decimal" : "numeric"}
            aria-invalid={!!error || undefined}
            className={cn(inputClass, "max-w-44")}
            value={typeof value === "string" ? value : ""}
            onChange={(e) => set(e.target.value)}
          />
          {q.unit && <span className="text-muted">{q.unit}</span>}
        </div>
      )}

      {q.type === "single" && (
        <SingleChoice
          question={q}
          invalid={Boolean(error)}
          value={value}
          otherValue={answers[otherKey(q.id)]}
          onChange={set}
          onOtherChange={(v) => onChange(otherKey(q.id), v)}
        />
      )}
      {q.type === "multi" && (
        <MultiChoice
          question={q}
          value={value}
          otherValue={answers[otherKey(q.id)]}
          onChange={set}
          onOtherChange={(v) => onChange(otherKey(q.id), v)}
        />
      )}
      {q.type === "rating" && <Rating question={q} value={value} onChange={set} />}
      {q.type === "ratingGrid" && <RatingGrid question={q} value={value} onChange={set} />}
      {q.type === "table" && <TableInput question={q} value={value} onChange={set} />}

      <FieldError id={`${q.id}-error`} message={error} />
    </Wrapper>
  );
}
