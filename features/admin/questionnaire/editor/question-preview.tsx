"use client";

import { useState } from "react";
import { Card } from "@/components/ui";
import { QuestionField } from "@/features/survey/components/questions/question-field";
import { allQuestions, type Answers, type Option, type SurveySection } from "@/features/survey/questionnaire";
import { describeCondition } from "@/features/survey/questionnaire/conditions";
import { validateAnswers } from "@/features/survey/questionnaire/validate";
import { fitAnswers } from "@/features/survey/questionnaire/visibility";
import { checkCondition, draftToQuestion, type QuestionDraft } from "../draft";

type QuestionPreviewProps = { draft: QuestionDraft; section: SurveySection; questionKey: string | null; universities: readonly Option[] };

/** The question exactly as the survey draws it. It can be filled in to try its rules. */
export function QuestionPreview({ draft, section, questionKey, universities }: QuestionPreviewProps) {
  const [given, setAnswers] = useState<Answers>({});
  const id = `preview-${questionKey ?? "new"}`;
  const question = draftToQuestion(id, draft, universities);
  const form = { parts: [{ id: "preview", title: "", questions: [question] }] };
  const answers = fitAnswers(form, given);
  const questions = allQuestions(section);
  const parent = draft.showIfQuestion ? questions.find((q) => q.id === draft.showIfQuestion) : undefined;

  return (
    <aside aria-label="Preview" className="min-w-0 xl:sticky xl:top-20">
      <Card padding="none" className="max-h-[calc(100dvh-7rem)] overflow-y-auto">
        <div className="border-b border-line px-5 py-3.5">
          <h2 className="text-base font-semibold">Preview</h2>
          <p className="text-[13px] text-muted">
            {parent &&
              checkCondition(draft) &&
              `Shown when ${describeCondition({ question: parent.id, test: draft.showIfTest, anyOf: draft.showIfValues }, parent, questions)}. `}
            Try it out; nothing is saved.
          </p>
        </div>
        <div className="p-5">
          <QuestionField
            question={question}
            answers={answers}
            // An untouched required question isn't a mistake yet.
            error={id in given ? validateAnswers(form, answers).errors[id] : undefined}
            onChange={(key, value) => setAnswers((a) => ({ ...a, [key]: value }))}
          />
        </div>
      </Card>
    </aside>
  );
}
