"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { RichTextEditor } from "@/components/rich-text/rich-text-editor";
import { Alert, Button, ConfirmDialog, useToast } from "@/components/ui";
import { legalTitles, type LegalKind } from "@/features/legal/documents";
import type { RichNode } from "@/lib/rich-text";
import { discardLegalDraftAction, publishLegalAction, saveLegalDraftAction } from "./actions";
import type { WorkingText } from "./server/documents";

const SAVE_AFTER = 1500;

type LegalEditorProps = { kind: LegalKind; working: WorkingText; /** 0 before the first one. */ liveVersion: number };

/** The text, saved as a draft while the admin types, and the buttons to publish it or throw it away. */
export function LegalEditor({ kind, working, liveVersion }: LegalEditorProps) {
  const toast = useToast();
  const [start, setStart] = useState({ content: working.content, round: 0 });
  const [hasDraft, setHasDraft] = useState(working.hasDraft);
  const { save, status, problem, setProblem, change, revision } = useDraft(kind, working.revision, () => setHasDraft(true));
  const [asking, setAsking] = useState<"publish" | "discard" | null>(null);
  const [pending, startTransition] = useTransition();
  const title = legalTitles[kind];

  function ask(what: "publish" | "discard") {
    setProblem(undefined);
    setAsking(what);
  }

  function publish() {
    startTransition(async () => {
      // The last words typed may not have been saved yet.
      if (!(await save())) return setAsking(null);
      const result = await publishLegalAction(kind, revision.current);
      setAsking(null);
      if (!result.ok) return setProblem(result.message);
      revision.current = result.data;
      setHasDraft(false);
      toast(`${title} published`);
    });
  }

  function discard() {
    startTransition(async () => {
      if (!(await save())) return setAsking(null);
      const result = await discardLegalDraftAction(kind, revision.current);
      setAsking(null);
      if (!result.ok) return setProblem(result.message);
      revision.current = result.data.revision;
      setHasDraft(false);
      setStart({ content: result.data.content, round: start.round + 1 });
      toast("Draft thrown away");
    });
  }

  const changed = hasDraft || status !== "saved";
  return (
    <div className="flex flex-col gap-4">
      {problem && <Alert tone="error">{problem}</Alert>}
      <RichTextEditor key={start.round} label={title} content={start.content} onChange={change} stickyClassName="sm:top-16" />
      <div className="flex flex-wrap items-center justify-end gap-2">
        <p role="status" className="mr-auto text-sm text-muted">
          {status === "failed"
            ? "Your last changes aren't saved."
            : status !== "saved"
              ? "Saving…"
              : changed
                ? "Draft saved. Only admins can see it."
                : liveVersion
                  ? "This is the live text. Changes are saved as a draft until you publish."
                  : "This is a starting text. Fill in the parts that say [Add …]."}
        </p>
        {status === "failed" && (
          <Button variant="outline" size="sm" onClick={save}>
            Try again
          </Button>
        )}
        {changed && (
          <Button variant="outline" size="sm" onClick={() => ask("discard")}>
            Discard draft
          </Button>
        )}
        <Button size="sm" disabled={!changed} onClick={() => ask("publish")}>
          Publish
        </Button>
      </div>

      <ConfirmDialog
        open={asking === "publish"}
        title={`Publish the ${title}?`}
        confirmLabel="Publish"
        pending={pending}
        onConfirm={publish}
        onClose={() => setAsking(null)}
      >
        <p>It becomes version {liveVersion + 1}. Everyone who begins a survey from now on must agree to it.</p>
        <p>A published version can&apos;t be edited or deleted. To change it, publish a new one.</p>
      </ConfirmDialog>
      <ConfirmDialog
        open={asking === "discard"}
        title="Discard this draft?"
        confirmLabel="Discard draft"
        danger
        pending={pending}
        onConfirm={discard}
        onClose={() => setAsking(null)}
      >
        <p>{liveVersion ? "The text goes back to the live version." : "The text goes back to the starting text."} You can&apos;t undo this.</p>
      </ConfirmDialog>
    </div>
  );
}

type Status = "saved" | "waiting" | "failed";

/** Saves the text a moment after the last change, one save at a time, and when the page is left. */
function useDraft(kind: LegalKind, firstRevision: string, onSaved: () => void) {
  const revision = useRef(firstRevision);
  const unsaved = useRef<RichNode | null>(null);
  const saving = useRef<Promise<boolean> | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [status, setStatus] = useState<Status>("saved");
  const [problem, setProblem] = useState<string>();

  /** True once everything is saved, including what was typed meanwhile. */
  const save = useCallback(async (): Promise<boolean> => {
    clearTimeout(timer.current);
    for (;;) {
      if (saving.current) {
        await saving.current;
        continue;
      }
      const doc = unsaved.current;
      if (!doc) {
        setStatus("saved");
        return true;
      }
      unsaved.current = null;
      saving.current = saveLegalDraftAction(kind, doc, revision.current).then(
        (result) => {
          if (result.ok) revision.current = result.data;
          setProblem(result.ok ? undefined : result.message);
          return result.ok;
        },
        () => {
          setProblem("We couldn't save your changes. Check your connection and try again.");
          return false;
        },
      );
      const ok = await saving.current;
      saving.current = null;
      if (!ok) {
        // Anything typed since then is newer.
        unsaved.current ??= doc;
        setStatus("failed");
        return false;
      }
      onSaved();
    }
  }, [kind, onSaved]);

  const latestSave = useRef(save);
  useEffect(() => {
    latestSave.current = save;
  });

  function change(doc: RichNode) {
    unsaved.current = doc;
    setStatus("waiting");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => latestSave.current(), SAVE_AFTER);
  }

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (unsaved.current || saving.current) event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("beforeunload", warn);
      // Going to another admin page: save what is left.
      void latestSave.current();
    };
  }, []);

  return { save, status, problem, setProblem, change, revision };
}
