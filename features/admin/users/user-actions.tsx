"use client";

import { useState, useTransition } from "react";
import { Button, ConfirmDialog, Icon, useToast } from "@/components/ui";
import { useChange } from "../shared/use-change";
import { removeUserAction, renewSignInLinkAction } from "./actions";
import { SignInLinkDialog, type SignInLink } from "./sign-in-link-dialog";
import { UserDialog, type EditableUser, type SurveyChoice } from "./user-dialog";

type UserActionsProps = { user: EditableUser; surveys: readonly SurveyChoice[]; isYou: boolean };

/** Edit a person, make them a new sign-in link, or remove them. */
export function UserActions({ user, surveys, isYou }: UserActionsProps) {
  const toast = useToast();
  const [removing, setRemoving] = useState(false);
  const [link, setLink] = useState<SignInLink | null>(null);
  const [making, startTransition] = useTransition();
  const { run, pending, error, clearError } = useChange();

  function makeLink() {
    startTransition(async () => {
      const result = await renewSignInLinkAction(user.id);
      if (result.ok) setLink({ name: user.name, url: result.data });
      else toast(result.message, "error");
    });
  }

  return (
    <div className="inline-flex items-center justify-end">
      <UserDialog user={user} surveys={surveys} isYou={isYou} />
      {!isYou && (
        <>
          <Button
            variant="ghost"
            size="icon"
            disabled={making}
            aria-label={`New sign-in link for ${user.name}`}
            title="New sign-in link"
            onClick={makeLink}
          >
            <Icon name="link" size={18} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Remove ${user.name}`}
            onClick={() => {
              clearError();
              setRemoving(true);
            }}
          >
            <Icon name="trash" size={18} />
          </Button>
        </>
      )}
      <ConfirmDialog
        open={removing}
        danger
        title={`Remove ${user.name}?`}
        confirmLabel="Remove user"
        pending={pending}
        error={error}
        onClose={() => setRemoving(false)}
        onConfirm={() => run(() => removeUserAction(user.id), `${user.name} was removed`, () => setRemoving(false))}
      >
        <p className="text-left">They are signed out at once and can&apos;t sign in again. Surveys and responses aren&apos;t affected.</p>
      </ConfirmDialog>
      <SignInLinkDialog link={link} onClose={() => setLink(null)} />
    </div>
  );
}
