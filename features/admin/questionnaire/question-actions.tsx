"use client";

import { useState } from "react";
import { Button, ButtonLink, ConfirmDialog, Icon } from "@/components/ui";
import { routes } from "@/config/routes";
import { deleteQuestionAction, moveQuestionAction, setQuestionActiveAction, setQuestionRequiredAction } from "./actions";
import { MoveButtons } from "./move-buttons";
import { useChange } from "../shared/use-change";

export type QuestionActionsProps = {
  slug: string;
  question: { id: string; number: string; active: boolean; required: boolean };
  answers: number;
  /** The numbers and names of questions that depend on this one. */
  followUps: { id: string; label: string; active: boolean }[];
  isFirst: boolean;
  isLast: boolean;
};

/** Everything an admin can do to a question from the list. */
export function QuestionActions({ slug, question, answers, followUps, isFirst, isLast }: QuestionActionsProps) {
  const { id, number, active, required } = question;
  const [asking, setAsking] = useState<"status" | "delete" | null>(null);
  const { run, pending, error, clearError } = useChange();
  const requirement = useChange({ toastErrors: true });
  const ask = (what: typeof asking) => {
    clearError();
    setAsking(what);
  };
  const close = () => ask(null);
  const affected = followUps.filter((q) => q.active);

  return (
    <div className="relative z-1 flex items-center">
      <MoveButtons name={number} isFirst={isFirst} isLast={isLast} move={(d) => moveQuestionAction(slug, id, d)} />
      <ButtonLink href={routes.admin.newQuestion(slug, { copy: id })} variant="ghost" size="icon" aria-label={`Copy ${number}`} title="Copy">
        <Icon name="copy" size={18} />
      </ButtonLink>
      {answers === 0 && (
        <Button variant="ghost" size="icon" aria-label={`Delete ${number}`} title="Delete" onClick={() => ask("delete")}>
          <Icon name="trash" size={18} />
        </Button>
      )}
      <Button
        variant="ghost"
        size="sm"
        disabled={requirement.pending}
        aria-label={required ? `Make ${number} optional` : `Make ${number} required`}
        onClick={() =>
          requirement.run(() => setQuestionRequiredAction(slug, id, !required), `${number} is now ${required ? "optional" : "required"}`)
        }
      >
        {required ? "Make optional" : "Make required"}
      </Button>
      <Button variant="ghost" size="sm" onClick={() => ask("status")}>
        {active ? "Deactivate" : "Activate"}
      </Button>

      <ConfirmDialog
        open={asking === "status"}
        title={`${active ? "Deactivate" : "Activate"} ${number}?`}
        confirmLabel={active ? "Deactivate" : "Activate"}
        pending={pending}
        error={error}
        onClose={close}
        onConfirm={() => run(() => setQuestionActiveAction(slug, id, !active), `${number} is now ${active ? "inactive" : "active"}`, close)}
      >
        <p>
          {active
            ? "People will no longer see this question. Answers you already have are kept."
            : "People will see this question again straight away."}
        </p>
        {active && affected.length > 0 && <Affected intro="These questions depend on it, so they will be hidden too:" questions={affected} />}
      </ConfirmDialog>
      <ConfirmDialog
        open={asking === "delete"}
        danger
        title={`Delete ${number}?`}
        confirmLabel="Delete question"
        pending={pending}
        error={error}
        onClose={close}
        onConfirm={() => run(() => deleteQuestionAction(slug, id), `${number} was deleted`, close)}
      >
        <p>Nobody has answered this question yet, so it can be deleted for good. This can&apos;t be undone.</p>
        {followUps.length > 0 && <Affected intro="These questions depend on it. Delete them or change their condition first:" questions={followUps} />}
      </ConfirmDialog>
    </div>
  );
}

function Affected({ intro, questions }: { intro: string; questions: { id: string; label: string }[] }) {
  return (
    <div className="rounded-lg bg-yellow-soft px-4 py-3">
      <p>{intro}</p>
      <ul className="mt-1.5 list-disc pl-5">
        {questions.map((q) => (
          <li key={q.id}>{q.label}</li>
        ))}
      </ul>
    </div>
  );
}
