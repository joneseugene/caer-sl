"use client";

import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import { useState } from "react";
import { cn } from "@/lib/cn";
import type { RichNode } from "@/lib/rich-text";
import { extensions } from "./extensions";
import { Toolbar } from "./toolbar";

type RichTextEditorProps = {
  /** Read out for the text area. */
  label: string;
  /** The text to start with. Change `key` to start again with another. */
  content: RichNode;
  onChange: (doc: RichNode) => void;
  /** Sticks to the top of the page under this class, e.g. below a sticky header. */
  stickyClassName?: string;
};

/** A text editor that shows the text as readers will see it. */
export function RichTextEditor({ label, content, onChange, stickyClassName = "top-0" }: RichTextEditorProps) {
  const [expanded, setExpanded] = useState(false);
  const editor = useEditor({
    extensions,
    content,
    // Drawn in the browser only, so the server's page always matches.
    immediatelyRender: false,
    editorProps: {
      attributes: { class: "rich-text", role: "textbox", "aria-multiline": "true", "aria-label": label },
      // Headings from Word and other pages keep the nearest level there is here.
      transformPastedHTML: (html) => html.replace(/(<\/?)h1\b/gi, "$1h2").replace(/(<\/?)h[56]\b/gi, "$1h4"),
    },
    // The editor's own objects have no prototype, and a server action drops those. Copy them into plain ones.
    onUpdate: ({ editor: e }) => onChange(JSON.parse(JSON.stringify(e.getJSON())) as RichNode),
  });

  return (
    <div
      onKeyDown={(e) => {
        if (e.key === "Escape" && expanded && !e.defaultPrevented) setExpanded(false);
      }}
      className={cn("flex flex-col bg-white", expanded ? "fixed inset-0 z-50 overflow-y-auto" : "rounded-xl border border-line shadow-card")}
    >
      <div
        className={cn(
          "z-[5] rounded-t-xl border-b border-line bg-surface",
          expanded ? "sm:sticky sm:top-0" : cn("sm:sticky", stickyClassName),
        )}
      >
        {editor ? <Toolbar editor={editor} expanded={expanded} onToggleExpanded={() => setExpanded(!expanded)} /> : <div className="h-13" />}
      </div>
      <EditorContent editor={editor} className="mx-auto flex min-h-[420px] w-full max-w-[820px] flex-1 flex-col px-5 py-7 sm:px-8 [&>.rich-text]:flex-1" />
      {editor && <WordCount editor={editor} />}
    </div>
  );
}

function WordCount({ editor }: { editor: Editor }) {
  const words = useEditorState({ editor, selector: ({ editor: e }) => e.storage.characterCount.words() });
  return <p className="border-t border-line px-5 py-2.5 text-right text-[13px] text-muted">{words.toLocaleString("en-GB")} words</p>;
}
