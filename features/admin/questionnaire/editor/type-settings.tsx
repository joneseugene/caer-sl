"use client";

import { SelectInput, Switch, TextInput } from "@/components/ui";
import { allQuestions } from "@/features/survey/questionnaire";
import { canPrefillEmail, optionWords, usesOptions, type SettingsDraft } from "../draft";
import { ColumnList } from "./column-list";
import { OptionList } from "./option-list";
import { Group, type EditorProps } from "./question-editor";

const formats = [
  { value: "text", label: "Any text" },
  { value: "email", label: "Email address" },
  { value: "tel", label: "Phone number" },
  { value: "contact", label: "Phone number or email address" },
  { value: "url", label: "Web link" },
];

type TextSetting = { [K in keyof SettingsDraft]: SettingsDraft[K] extends string ? K : never }[keyof SettingsDraft];

/** Connects a text setting to its control. */
const bind = ({ draft, errors, changeSettings }: EditorProps, key: TextSetting) => ({
  value: draft.settings[key],
  error: errors[`settings.${key}`],
  onChange: (e: { target: { value: string } }) => changeSettings({ [key]: e.target.value }),
});

/** The settings that belong to the chosen type. */
export function TypeSettings(props: EditorProps) {
  const { draft, errors, changeSettings } = props;
  const s = draft.settings;

  switch (draft.type) {
    case "text":
      return (
        <Group title="Text settings">
          <Switch
            label="Long answer"
            hint="A bigger box, for a few sentences."
            checked={s.multiline}
            onChange={(multiline) => changeSettings({ multiline })}
          />
          {!s.multiline && (
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectInput label="Format" options={formats} {...bind(props, "inputType")} />
              <TextInput label="Example in the box (optional)" {...bind(props, "placeholder")} />
            </div>
          )}
          {canPrefillEmail(s) && (
            <Switch
              label="Start with the email they began with"
              hint="Saves typing it again. They can change or clear it."
              checked={s.prefillEmail}
              onChange={(prefillEmail) => changeSettings({ prefillEmail })}
            />
          )}
        </Group>
      );
    case "number":
      return <NumberSettings {...props} />;
    case "single":
      return (
        <Group title="Options" error={errors["settings.universities"]}>
          <Switch
            label="Use the list of universities"
            hint={
              props.answers > 0
                ? "This is fixed because people have answered."
                : "Shows a searchable dropdown that always ends with “Other (please specify)”. Keep the list up to date on the Universities page."
            }
            checked={s.universities}
            disabled={props.answers > 0}
            onChange={(universities) => changeSettings({ universities })}
          />
          {!s.universities && (
            <>
              <Options {...props} />
              <OtherSwitch {...props} />
              <Switch
                label="Show options side by side"
                hint="Best for a few short options, like Yes and No."
                checked={s.inline}
                onChange={(inline) => changeSettings({ inline })}
              />
            </>
          )}
        </Group>
      );
    case "multi":
      return (
        <Group title="Options">
          <Options {...props} />
          <OtherSwitch {...props} />
          <TextInput label="Most that can be ticked" placeholder="No limit" inputMode="numeric" className="sm:w-56" {...bind(props, "maxChoices")} />
        </Group>
      );
    case "rating":
      return (
        <Group title="What the scores mean">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput label="1 means" {...bind(props, "low")} />
            <TextInput label="5 means" {...bind(props, "high")} />
          </div>
        </Group>
      );
    case "ratingGrid":
      return (
        <>
          <Group title="Items to score">
            <Options {...props} />
          </Group>
          <Group title="What the scores mean" error={errors["settings.scale"]}>
            <div className="grid gap-4 sm:grid-cols-5">
              {s.scale.map((label, i) => (
                <TextInput
                  key={i}
                  label={String(i + 1)}
                  value={label}
                  onChange={(e) => changeSettings({ scale: s.scale.map((old, at) => (at === i ? e.target.value : old)) })}
                />
              ))}
            </div>
          </Group>
        </>
      );
    case "table":
      return <TableSettings {...props} />;
  }
}

function NumberSettings(props: EditorProps) {
  const { draft, changeSettings, section, questionKey } = props;
  const s = draft.settings;
  const numbers = allQuestions(section).filter((q) => q.type === "number" && q.id !== questionKey);

  function limitBy(id: string) {
    const other = numbers.find((q) => q.id === id);
    changeSettings({
      atMostQuestion: id,
      atMostMessage: s.atMostMessage || (other ? `This can't be more than your answer to ${other.number}.` : ""),
    });
  }

  return (
    <Group title="Number settings">
      <div className="grid gap-4 sm:grid-cols-3">
        <TextInput label="Lowest allowed" inputMode="decimal" placeholder="0" {...bind(props, "min")} />
        <TextInput label="Highest allowed" inputMode="decimal" placeholder="No limit" {...bind(props, "max")} />
        <TextInput label="Unit" placeholder="e.g. SLE, weeks, %" {...bind(props, "unit")} />
      </div>
      <Switch label="Allow decimals" checked={s.decimal} onChange={(decimal) => changeSettings({ decimal })} />
      {numbers.length > 0 && (
        <SelectInput
          label="Can't be more than the answer to"
          value={s.atMostQuestion}
          options={[{ value: "", label: "No limit" }, ...numbers.map((q) => ({ value: q.id, label: `${q.number} ${q.label}` }))]}
          onChange={(e) => limitBy(e.target.value)}
        />
      )}
      {s.atMostQuestion && <TextInput label="Message when it is more" {...bind(props, "atMostMessage")} />}
    </Group>
  );
}

function TableSettings(props: EditorProps) {
  const { draft, errors, change, changeSettings, answers } = props;
  const s = draft.settings;
  const figures = draft.columns.filter((c) => c.type === "number" && !c.retired);
  return (
    <>
      <Group title="Rows" error={errors["settings.openRows"]}>
        <Switch
          label="People add their own rows"
          hint={
            answers > 0 ? "This is fixed because people have answered." : "For lists you can't know in advance, like faculties or universities."
          }
          checked={s.openRows}
          disabled={answers > 0}
          onChange={(openRows) => changeSettings({ openRows })}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="Heading of the first column" placeholder="e.g. Level of study" {...bind(props, "rowHeader")} />
          {s.openRows && <TextInput label="Most rows allowed" placeholder="20" inputMode="numeric" {...bind(props, "maxRows")} />}
        </div>
        {s.openRows && (
          <Switch
            label="Each row is a university"
            hint="People choose from the list of universities, or type one that isn't there."
            checked={s.universityRows}
            onChange={(universityRows) => changeSettings({ universityRows })}
          />
        )}
        {usesOptions(draft) && <Options {...props} />}
      </Group>
      <Group title="Columns and totals">
        <ColumnList columns={draft.columns} errors={errors} answered={answers > 0} onChange={(columns) => change({ columns })} />
        <Switch
          label="Show a total row"
          hint="Adds up each number column."
          checked={s.totalRow}
          onChange={(totalRow) => changeSettings({ totalRow })}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectInput
            label="Column that must reach a set total"
            {...bind(props, "sumColumn")}
            options={[{ value: "", label: "None" }, ...figures.map((c) => ({ value: c.id, label: c.label || "Untitled" }))]}
          />
          {s.sumColumn && <TextInput label="Total to reach" placeholder="e.g. 100" inputMode="decimal" {...bind(props, "sumValue")} />}
        </div>
      </Group>
    </>
  );
}

function Options({ draft, errors, change, section, questionKey, answers }: EditorProps) {
  const opens: Record<string, string[]> = {};
  for (const q of allQuestions(section)) {
    if (!questionKey || q.showIf?.question !== questionKey || q.showIf.test) continue;
    for (const value of q.showIf.anyOf) (opens[value] ??= []).push(`“${q.label}”`);
  }
  return (
    <OptionList
      options={draft.options}
      words={optionWords[draft.type]!}
      errors={errors}
      canBeExclusive={draft.type === "multi"}
      answered={answers > 0}
      opens={opens}
      onChange={(options) => change({ options })}
    />
  );
}

function OtherSwitch({ draft, changeSettings }: EditorProps) {
  return (
    <Switch
      label="Add “Other (please specify)”"
      hint="Opens a text box when chosen."
      checked={draft.settings.other}
      onChange={(other) => changeSettings({ other })}
    />
  );
}
