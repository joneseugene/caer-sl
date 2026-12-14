"use client";

import { useEditorState, type Editor } from "@tiptap/react";
import { useState, type ReactNode } from "react";
import { Button, Dialog, Dropdown, TextInput } from "@/components/ui";
import { cn } from "@/lib/cn";
import { isSafeLink } from "@/lib/rich-text";
import { ToolbarIcon, type ToolbarIconName } from "./toolbar-icon";

const styles = [
  { value: "paragraph", label: "Paragraph" },
  { value: "2", label: "Heading" },
  { value: "3", label: "Subheading" },
  { value: "4", label: "Small heading" },
];

const sizes = [
  { value: "", label: "Normal size" },
  { value: "13px", label: "Small" },
  { value: "20px", label: "Large" },
  { value: "26px", label: "Extra large" },
];

const textColors = { Black: "#000000", Navy: "#14233c", Grey: "#4a5a70", Blue: "#1d4ed8", Green: "#15703a", Red: "#b42318", Orange: "#b45309", Purple: "#6d28d9" };
const highlights = { Yellow: "#fdeb9c", Blue: "#d6e3ff", Green: "#cdeedd", Red: "#fbd5d1", Orange: "#fde0bf", Purple: "#e6dbfb", Grey: "#e3e8ee", Navy: "#b9c5d8" };

const alignments = ["left", "center", "right", "justify"] as const;

const toolClass =
  "flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-blue disabled:cursor-default disabled:opacity-35";
const toneClass = (on?: boolean) => (on ? "bg-navy text-white" : "enabled:hover:bg-line");

type ToolProps = { icon: ToolbarIconName; label: string; on?: boolean; disabled?: boolean; onClick: () => void };

function Tool({ icon, label, on, disabled, onClick }: ToolProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={on}
      disabled={disabled}
      // Keeps the cursor where it is in the text.
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={cn(toolClass, toneClass(on))}
    >
      <ToolbarIcon name={icon} />
    </button>
  );
}

const Group = ({ label, children }: { label: string; children: ReactNode }) => (
  <div role="group" aria-label={label} className="flex items-center gap-0.5 sm:border-r sm:border-line-strong sm:pr-1.5">
    {children}
  </div>
);

function Picker({ label, value, options, onChange, className }: { label: string; value: string; options: typeof sizes; onChange: (value: string) => void; className: string }) {
  const known = options.some((o) => o.value === value);
  return (
    <select
      aria-label={label}
      title={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={cn("h-9 cursor-pointer rounded-md border border-line-strong bg-white px-2 text-sm font-medium", className)}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
      {/* A size that came with pasted text. */}
      {!known && <option value={value}>{value}</option>}
    </select>
  );
}

/** At the bottom of the screen on phones, where there is no room beside the button. */
const panelClass = "p-3 max-sm:fixed max-sm:inset-x-4 max-sm:bottom-4 max-sm:top-auto sm:left-0 sm:w-56";

type ColorMenuProps = { icon: ToolbarIconName; label: string; colors: Record<string, string>; value?: string; none: string; onPick: (color: string | null) => void };

function ColorMenu({ icon, label, colors, value, none, onPick }: ColorMenuProps) {
  return (
    <Dropdown
      label={label}
      trigger={
        <>
          <ToolbarIcon name={icon} />
          <span className="absolute inset-x-2 bottom-1 h-1 rounded-full border border-line-strong" style={{ backgroundColor: value ?? "#ffffff" }} />
        </>
      }
      triggerClassName={cn(toolClass, toneClass(), "relative pb-1")}
      panelClassName={panelClass}
    >
      <p className="mb-2 text-[13px] font-semibold text-muted">{label}</p>
      <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-4">
        {Object.entries(colors).map(([name, color]) => (
          <button
            key={name}
            type="button"
            data-close
            aria-label={name}
            title={name}
            aria-pressed={value === color}
            onClick={() => onPick(color)}
            className={cn("h-9 cursor-pointer rounded-md border", value === color ? "border-navy ring-2 ring-blue" : "border-line-strong")}
            style={{ backgroundColor: color }}
          />
        ))}
      </div>
      <Button data-close variant="outline" size="sm" fullWidth className="mt-2.5" onClick={() => onPick(null)}>
        {none}
      </Button>
    </Dropdown>
  );
}

function TableMenu({ editor, inTable }: { editor: Editor; inTable: boolean }) {
  const run = (change: (chain: ReturnType<Editor["chain"]>) => ReturnType<Editor["chain"]>) => () => change(editor.chain().focus()).run();
  const items = inTable
    ? [
        ["Add row above", run((c) => c.addRowBefore())],
        ["Add row below", run((c) => c.addRowAfter())],
        ["Add column before", run((c) => c.addColumnBefore())],
        ["Add column after", run((c) => c.addColumnAfter())],
        ["Turn heading row on or off", run((c) => c.toggleHeaderRow())],
        ["Merge or split cells", run((c) => c.mergeOrSplit())],
        ["Delete row", run((c) => c.deleteRow())],
        ["Delete column", run((c) => c.deleteColumn())],
        ["Delete table", run((c) => c.deleteTable())],
      ] as const
    : ([2, 3, 4, 5] as const).map((cols) => [`${cols} columns`, run((c) => c.insertTable({ rows: 3, cols, withHeaderRow: true }))] as const);
  return (
    <Dropdown
      label="Table"
      trigger={<ToolbarIcon name="table" />}
      triggerClassName={cn(toolClass, toneClass(inTable))}
      panelClassName={cn(panelClass, "max-h-[70dvh] overflow-y-auto")}
    >
      <p className="mb-1 px-2 text-[13px] font-semibold text-muted">{inTable ? "Change the table" : "Insert a table"}</p>
      {items.map(([label, onClick]) => (
        <button
          key={label}
          type="button"
          data-close
          onClick={onClick}
          className={cn("block w-full cursor-pointer rounded-md px-2 py-2 text-left text-sm hover:bg-surface", label.startsWith("Delete") && "text-danger")}
        >
          {label}
        </button>
      ))}
    </Dropdown>
  );
}

function LinkTool({ editor, on }: { editor: Editor; on: boolean }) {
  const [address, setAddress] = useState<string | null>(null);
  const [error, setError] = useState<string>();
  const close = () => setAddress(null);

  function open() {
    setError(undefined);
    setAddress(String(editor.getAttributes("link").href ?? ""));
  }

  function save() {
    const typed = address?.trim() ?? "";
    const href = /^([a-z][a-z\d+.-]*:|\/|#)/i.test(typed) ? typed : typed.includes("@") ? `mailto:${typed}` : `https://${typed}`;
    if (!typed || /\s/.test(typed) || !isSafeLink(href)) return setError("Enter a web address or an email address.");
    const chain = editor.chain().focus().extendMarkRange("link");
    // Without selected text, the address itself becomes the text.
    if (editor.state.selection.empty && !on) chain.insertContent({ type: "text", text: typed, marks: [{ type: "link", attrs: { href } }] }).run();
    else chain.setLink({ href }).run();
    close();
  }

  return (
    <>
      <Tool icon="link" label="Link" on={on} onClick={open} />
      <Dialog
        open={address !== null}
        onClose={close}
        title={on ? "Change the link" : "Add a link"}
        footer={
          <>
            {on && (
              <Button
                variant="outline"
                size="sm"
                className="mr-auto"
                onClick={() => {
                  editor.chain().focus().extendMarkRange("link").unsetLink().run();
                  close();
                }}
              >
                Remove link
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={close}>
              Cancel
            </Button>
            <Button size="sm" onClick={save}>
              {on ? "Save" : "Add link"}
            </Button>
          </>
        }
      >
        <TextInput
          label="Address"
          data-autofocus
          inputMode="url"
          placeholder="e.g. https://example.com or name@example.com"
          value={address ?? ""}
          error={error}
          onChange={(e) => setAddress(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            save();
          }}
        />
      </Dialog>
    </>
  );
}

type ToolbarProps = { editor: Editor; expanded: boolean; onToggleExpanded: () => void };

export function Toolbar({ editor, expanded, onToggleExpanded }: ToolbarProps) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => {
      const style = e.getAttributes("textStyle");
      return {
        undo: e.can().undo(),
        redo: e.can().redo(),
        block: e.isActive("heading") ? String(e.getAttributes("heading").level) : "paragraph",
        size: String(style.fontSize ?? ""),
        color: style.color as string | undefined,
        highlight: style.backgroundColor as string | undefined,
        bold: e.isActive("bold"),
        italic: e.isActive("italic"),
        underline: e.isActive("underline"),
        strike: e.isActive("strike"),
        subscript: e.isActive("subscript"),
        superscript: e.isActive("superscript"),
        bullets: e.isActive("bulletList"),
        numbers: e.isActive("orderedList"),
        indent: e.can().sinkListItem("listItem"),
        outdent: e.can().liftListItem("listItem"),
        quote: e.isActive("blockquote"),
        link: e.isActive("link"),
        table: e.isActive("table"),
        align: alignments.find((a) => e.isActive({ textAlign: a })) ?? "left",
      };
    },
  });
  const chain = () => editor.chain().focus();

  return (
    <div role="toolbar" aria-label="Formatting" className="flex flex-wrap items-center gap-x-1.5 gap-y-1 px-2.5 py-2">
      <Group label="History">
        <Tool icon="undo" label="Undo" disabled={!s.undo} onClick={() => chain().undo().run()} />
        <Tool icon="redo" label="Redo" disabled={!s.redo} onClick={() => chain().redo().run()} />
      </Group>
      <Group label="Style">
        <Picker
          label="Text style"
          value={s.block}
          options={styles}
          className="w-34"
          onChange={(v) => (v === "paragraph" ? chain().setParagraph().run() : chain().setHeading({ level: Number(v) as 2 | 3 | 4 }).run())}
        />
        <Picker
          label="Text size"
          value={s.size}
          options={sizes}
          className="ml-1 w-31"
          onChange={(v) => (v ? chain().setFontSize(v).run() : chain().unsetFontSize().run())}
        />
      </Group>
      <Group label="Letters">
        <Tool icon="bold" label="Bold" on={s.bold} onClick={() => chain().toggleBold().run()} />
        <Tool icon="italic" label="Italic" on={s.italic} onClick={() => chain().toggleItalic().run()} />
        <Tool icon="underline" label="Underline" on={s.underline} onClick={() => chain().toggleUnderline().run()} />
        <Tool icon="strike" label="Strikethrough" on={s.strike} onClick={() => chain().toggleStrike().run()} />
        <Tool icon="subscript" label="Subscript" on={s.subscript} onClick={() => chain().unsetSuperscript().toggleSubscript().run()} />
        <Tool icon="superscript" label="Superscript" on={s.superscript} onClick={() => chain().unsetSubscript().toggleSuperscript().run()} />
      </Group>
      <Group label="Colours">
        <ColorMenu
          icon="color"
          label="Text colour"
          colors={textColors}
          value={s.color}
          none="Default colour"
          onPick={(c) => (c ? chain().setColor(c).run() : chain().unsetColor().run())}
        />
        <ColorMenu
          icon="highlight"
          label="Highlight"
          colors={highlights}
          value={s.highlight}
          none="No highlight"
          onPick={(c) => (c ? chain().setBackgroundColor(c).run() : chain().unsetBackgroundColor().run())}
        />
      </Group>
      <Group label="Alignment">
        {alignments.map((a) => (
          <Tool
            key={a}
            icon={a}
            label={a === "justify" ? "Justify" : a === "center" ? "Centre" : `Align ${a}`}
            on={s.align === a}
            onClick={() => (a === "left" ? chain().unsetTextAlign().run() : chain().setTextAlign(a).run())}
          />
        ))}
      </Group>
      <Group label="Lists">
        <Tool icon="bullets" label="Bulleted list" on={s.bullets} onClick={() => chain().toggleBulletList().run()} />
        <Tool icon="numbers" label="Numbered list" on={s.numbers} onClick={() => chain().toggleOrderedList().run()} />
        <Tool icon="outdent" label="Move list item out" disabled={!s.outdent} onClick={() => chain().liftListItem("listItem").run()} />
        <Tool icon="indent" label="Move list item in" disabled={!s.indent} onClick={() => chain().sinkListItem("listItem").run()} />
      </Group>
      <Group label="Insert">
        <LinkTool editor={editor} on={s.link} />
        <TableMenu editor={editor} inTable={s.table} />
        <Tool icon="quote" label="Quote" on={s.quote} onClick={() => chain().toggleBlockquote().run()} />
        <Tool icon="rule" label="Dividing line" onClick={() => chain().setHorizontalRule().run()} />
      </Group>
      <Tool icon="clear" label="Clear formatting" onClick={() => chain().unsetAllMarks().clearNodes().unsetTextAlign().run()} />
      <span className="ml-auto">
        <Tool icon={expanded ? "shrink" : "expand"} label={expanded ? "Exit full screen" : "Full screen"} on={expanded} onClick={onToggleExpanded} />
      </span>
    </div>
  );
}
