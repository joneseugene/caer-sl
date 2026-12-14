"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Alert, Button, Dialog, Icon, SelectInput, TextArea, TextInput, useToast } from "@/components/ui";
import { routes } from "@/config/routes";
import type { SectionInfo } from "@/features/survey/questionnaire";
import { saveSectionAction } from "./actions";
import { iconNames, sectionFields, sectionIcons, type SectionField } from "./section-schema";

type Values = Record<SectionField, string>;

const blank: Values = {
  letter: "", title: "", icon: "clipboard", choice: "", examples: "", greeting: "", why: "", haveReady: "", privacy: "",
};

type SectionDialogProps = {
  /** Leave out to add a section. */
  section?: SectionInfo;
  /** The survey a new section goes in. */
  surveyId?: string;
  /** The next free letter, for a new section. */
  nextLetter?: string;
};

/** The button and form for a section's details: its name and what people read before they start. */
export function SectionDialog({ section, surveyId, nextLetter = "" }: SectionDialogProps) {
  const router = useRouter();
  const toast = useToast();
  const [values, setValues] = useState<Values | null>(null);
  const [problem, setProblem] = useState<{ message: string; errors?: Partial<Record<string, string>> } | null>(null);
  const [pending, startTransition] = useTransition();
  const close = () => setValues(null);

  function open() {
    setProblem(null);
    setValues(
      section
        ? (Object.fromEntries(sectionFields.map((f) => [f, section[f]])) as Values)
        : { ...blank, letter: nextLetter },
    );
  }

  function save() {
    if (!values) return;
    startTransition(async () => {
      const result = await saveSectionAction(section ? { slug: section.slug } : { surveyId: surveyId ?? "" }, values);
      if (!result.ok) return setProblem(result);
      close();
      toast(section ? "Section saved" : "Section added. Add its questions, then activate it.");
      if (!section) router.push(routes.admin.section(result.data));
    });
  }

  const field = (name: SectionField) => ({
    required: true,
    value: values?.[name] ?? "",
    error: problem?.errors?.[name],
    onChange: (e: { target: { value: string } }) => setValues((v) => v && { ...v, [name]: e.target.value }),
  });

  return (
    <>
      <Button variant={section ? "outline" : "accent"} size="sm" className={section && "bg-white"} onClick={open}>
        <Icon name={section ? "edit" : "plus"} size={18} /> {section ? "Edit details" : "Add section"}
      </Button>
      <Dialog
        open={values !== null}
        onClose={close}
        placement="right"
        title={section ? "Section details" : "Add a section"}
        description={section ? undefined : "A group of respondents with their own questions. It stays hidden until you activate it."}
        footer={
          <>
            <Button variant="outline" size="sm" onClick={close}>
              Cancel
            </Button>
            <Button size="sm" disabled={pending} onClick={save}>
              {pending ? "Saving…" : section ? "Save" : "Add section"}
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-5">
          {problem && <Alert tone="error">{problem.message}</Alert>}
          <div className="grid grid-cols-[5rem_1fr] gap-3">
            <TextInput label="Letter" maxLength={2} {...field("letter")} />
            <TextInput label="Name" placeholder="e.g. Students" {...field("title")} />
          </div>
          <SelectInput label="Icon" options={sectionIcons.map((value) => ({ value, label: iconNames[value] }))} {...field("icon")} />
          <h3 className="-mb-2 border-t border-line pt-5 text-[13px] font-semibold text-muted">On the “Who are you?” screen</h3>
          <TextInput label="Choice" placeholder="e.g. I'm a student" {...field("choice")} />
          <TextInput label="Who this is for" placeholder="e.g. Anyone enrolled this year" {...field("examples")} />
          <h3 className="-mb-2 border-t border-line pt-5 text-[13px] font-semibold text-muted">After they choose it</h3>
          <TextInput label="Greeting" placeholder="e.g. Welcome, student" {...field("greeting")} />
          <TextArea label="Why their answers matter" {...field("why")} />
          <TextInput label="What to have ready" {...field("haveReady")} />
          <TextArea label="How their answers are kept private" {...field("privacy")} />
        </div>
      </Dialog>
    </>
  );
}
