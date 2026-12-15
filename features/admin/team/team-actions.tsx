"use client";

import { useState } from "react";
import { Button, ConfirmDialog, Icon } from "@/components/ui";
import { useChange } from "../shared/use-change";
import { deleteTeamMemberAction, moveTeamMemberAction, setTeamMemberActiveAction } from "./actions";
import { TeamDialog, type EditableTeamMember } from "./team-dialog";

type TeamActionsProps = { person: EditableTeamMember & { active: boolean }; isFirst: boolean; isLast: boolean };

/** Move a person, edit them, hide them from the website, or delete them. */
export function TeamActions({ person, isFirst, isLast }: TeamActionsProps) {
  const { id, name, active } = person;
  const [deleting, setDeleting] = useState(false);
  const { run, pending, error, clearError } = useChange();
  const quick = useChange({ toastErrors: true });
  const off = "disabled:bg-transparent disabled:opacity-35";

  return (
    <div className="inline-flex items-center justify-end">
      <Button
        variant="ghost"
        size="icon"
        className={off}
        aria-label={`Move ${name} up`}
        disabled={isFirst || quick.pending}
        onClick={() => quick.run(() => moveTeamMemberAction(id, -1), `${name} moved up`)}
      >
        <Icon name="chevronUp" size={18} />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className={off}
        aria-label={`Move ${name} down`}
        disabled={isLast || quick.pending}
        onClick={() => quick.run(() => moveTeamMemberAction(id, 1), `${name} moved down`)}
      >
        <Icon name="chevronDown" size={18} />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        disabled={quick.pending}
        aria-label={`${active ? "Hide" : "Show"} ${name}`}
        onClick={() => quick.run(() => setTeamMemberActiveAction(id, !active), active ? "Hidden from the website" : "Shown on the website")}
      >
        {active ? "Hide" : "Show"}
      </Button>
      <TeamDialog person={person} />
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Delete ${name}`}
        onClick={() => {
          clearError();
          setDeleting(true);
        }}
      >
        <Icon name="trash" size={18} />
      </Button>
      <ConfirmDialog
        open={deleting}
        danger
        title={`Delete ${name}?`}
        confirmLabel="Delete"
        pending={pending}
        error={error}
        onClose={() => setDeleting(false)}
        onConfirm={() => run(() => deleteTeamMemberAction(id), `${name} was deleted`, () => setDeleting(false))}
      >
        <p className="text-left">Their photo is deleted too. To take them off the website for now, hide them instead.</p>
      </ConfirmDialog>
    </div>
  );
}
