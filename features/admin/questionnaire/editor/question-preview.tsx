"use client";

import { useState } from "react";
import { Card } from "@/components/ui";
import { QuestionField } from "@/features/survey/components/questions/question-field";
import { allQuestions, optionLabel, type Answers, type SurveySection } from "@/features/survey/questionnaire";
import { validateAnswers } from "@/features/survey/questionnaire/validate";
import { fitAnswers } from "@/features/survey/questionnaire/visibility";
import { draftToQuestion, type QuestionDraft } from "../draft";

type QuestionPreviewProps = { draft: QuestionDraft; section: SurveySection; questionKey: string | null };

/** The question exactly as the survey draws it. It can be filled in to try its rules. */
export function QuestionPreview({ draft, section, questionKey }: QuestionPreviewProps) {
  const [given, setAnswers] = useState<Answers>({});
  const id = `preview-${questionKey ?? "new"}`;
  const question = draftToQuestion(id, draft);
  const form = { parts: [{ id: "preview", title: "", questions: [question] }] };
  const answers = fitAnswers(form, given);
  const parent = draft.showIfQuestion ? allQuestions(section).find((q) => q.id === draft.showIfQuestion) : undefined;

  return (
    <aside aria-label="Preview" className="min-w-0 xl:sticky xl:top-20">
      <Card padding="none" className="max-h-[calc(100dvh-7rem)] overflow-y-auto">
        <div className="border-b border-line px-5 py-3.5">
          <h2 className="text-base font-semibold">Preview</h2>
          <p className="text-[13px] text-muted">
            {parent &&
              draft.showIfValues.length > 0 &&
              `Shown when ${parent.number} is ${draft.showIfValues.map((v) => optionLabel(parent, v)).join(" or ")}. `}
            Try it out; nothing is saved.
          </p>
        </div>
        <div className="p-5">
          <QuestionField
            question={question}
            answers={answers}
            error={validateAnswers(form, answers).errors[id]}
            onChange={(key, value) => setAnswers((a) => ({ ...a, [key]: value }))}
          />
        </div>
      </Card>
    </aside>
  );
}
