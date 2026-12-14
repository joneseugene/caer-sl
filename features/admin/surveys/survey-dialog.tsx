"use client";

import { useState, useTransition } from "react";
import { Alert, Button, Dialog, Icon, SelectInput, TextArea, TextInput, useToast } from "@/components/ui";
import { surveyTitle, type SurveyInfo } from "@/features/survey/questionnaire/schedule";
import { saveSurveyAction } from "./actions";
import { toMomentInput, type SurveyField, type SurveyValues } from "./survey-schema";

const toValues = (s: SurveyInfo): SurveyValues => ({
  name: s.name,
  edition: s.edition,
  startsAt: toMomentInput(s.startsAt),
  endsAt: toMomentInput(s.endsAt),
  headline: s.headline,
  intro: s.intro,
  minutes: String(s.minutes),
  consent: s.consent,
});

const blank: SurveyValues = { name: "", edition: "", startsAt: "", endsAt: "", headline: "", intro: "", minutes: "20", consent: "" };

type SurveyDialogProps = {
  /** Leave out to add a survey. */
  survey?: SurveyInfo;
  /** For a new survey: the ones it can start as a copy of. */
  surveys?: readonly SurveyInfo[];
};

/** The button and form for a survey's dates and wording. */
export function SurveyDialog({ survey, surveys = [] }: SurveyDialogProps) {
  const toast = useToast();
  const [values, setValues] = useState<SurveyValues | null>(null);
  const [copyFrom, setCopyFrom] = useState("");
  const [problem, setProblem] = useState<{ message: string; errors?: Partial<Record<string, string>> } | null>(null);
  const [pending, startTransition] = useTransition();
  const close = () => setValues(null);

  /** A copy keeps the wording too; its round and dates are new. */
  function copy(id: string) {
    const source = surveys.find((s) => s.id === id);
    setCopyFrom(id);
    setValues((v) => ({
      ...(source ? toValues(source) : blank),
      edition: v?.edition ?? "",
      startsAt: v?.startsAt ?? "",
      endsAt: v?.endsAt ?? "",
    }));
  }

  function open() {
    setProblem(null);
    if (survey) setValues(toValues(survey));
    else copy(surveys[0]?.id ?? "");
  }

  function save() {
    if (!values) return;
    startTransition(async () => {
      const result = await saveSurveyAction(survey?.id ?? null, values, copyFrom);
      if (!result.ok) return setProblem(result);
      close();
      toast(survey ? "Survey saved" : "Survey added as a draft. Check its questionnaire, then publish it.");
    });
  }

  const field = (name: SurveyField) => ({
    required: name !== "startsAt" && name !== "endsAt",
    value: values?.[name] ?? "",
    error: problem?.errors?.[name],
    onChange: (e: { target: { value: string } }) => setValues((v) => v && { ...v, [name]: e.target.value }),
  });

  return (
    <>
      <Button variant={survey ? "outline" : "accent"} size="sm" onClick={open}>
        <Icon name={survey ? "edit" : "plus"} size={18} /> {survey ? "Edit" : "Add survey"}
      </Button>
      <Dialog
        open={values !== null}
        onClose={close}
        placement="right"
        title={survey ? "Survey details" : "Add a survey"}
        description={survey ? undefined : "It stays a draft until you publish it."}
        footer={
          <>
            <Button variant="outline" size="sm" onClick={close}>
              Cancel
            </Button>
            <Button size="sm" disabled={pending} onClick={save}>
              {pending ? "Saving…" : survey ? "Save" : "Add survey"}
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-5">
          {problem && <Alert tone="error">{problem.message}</Alert>}
          {!survey && surveys.length > 0 && (
            <SelectInput
              label="Questions"
              hint={copyFrom ? "The copy is separate: changing it doesn't change the original." : undefined}
              value={copyFrom}
              error={problem?.errors?.copyFrom}
              onChange={(e) => copy(e.target.value)}
              options={[
                ...surveys.map((s) => ({ value: s.id, label: `Copy from ${surveyTitle(s)}` })),
                { value: "", label: "Start with no questions" },
              ]}
            />
          )}
          <TextInput label="Name" placeholder="e.g. Graduate Employment Survey" {...field("name")} />
          <TextInput label="Round" placeholder="e.g. 2027/28" hint="Shown after the name." {...field("edition")} />
          <h3 className="-mb-2 border-t border-line pt-5 text-[13px] font-semibold text-muted">
            When people can answer (Sierra Leone time, GMT)
          </h3>
          <TextInput type="datetime-local" label="Start" hint="Leave empty to open as soon as it's published." {...field("startsAt")} />
          <TextInput type="datetime-local" label="End" hint="Leave empty to keep it open until you end it." {...field("endsAt")} />
          <h3 className="-mb-2 border-t border-line pt-5 text-[13px] font-semibold text-muted">On the survey page</h3>
          <TextArea label="Headline" {...field("headline")} />
          <TextArea label="Introduction" {...field("intro")} />
          <TextInput label="Minutes it takes" inputMode="numeric" {...field("minutes")} />
          <TextArea label="Consent statement" rows={7} hint="What people agree to before they begin." {...field("consent")} />
        </div>
      </Dialog>
    </>
  );
}
