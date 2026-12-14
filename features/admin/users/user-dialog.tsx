"use client";

import { useState, useTransition } from "react";
import { Alert, Button, Dialog, FieldError, Icon, TextInput, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { UserRole } from "@/lib/user-roles";
import { saveUserAction } from "./actions";
import { roleInfo } from "./roles";
import { SignInLinkDialog, type SignInLink } from "./sign-in-link-dialog";

export type SurveyChoice = { id: string; title: string };
export type EditableUser = { id: string; name: string; email: string; role: UserRole; surveys: string[] };
type Values = Omit<EditableUser, "id">;

const blank: Values = { name: "", email: "", role: "reviewer", surveys: [] };
const roleOrder = ["reviewer", "admin"] as const;

type UserDialogProps = {
  surveys: readonly SurveyChoice[];
  /** Leave out to add someone. */
  user?: EditableUser;
  /** You can't change your own role. */
  isYou?: boolean;
};

/** The button and form for a person: who they are, their role, and which surveys a reviewer sees. */
export function UserDialog({ surveys, user, isYou }: UserDialogProps) {
  const toast = useToast();
  const [values, setValues] = useState<Values | null>(null);
  const [link, setLink] = useState<SignInLink | null>(null);
  const [problem, setProblem] = useState<{ message: string; errors?: Partial<Record<string, string>> } | null>(null);
  const [pending, startTransition] = useTransition();
  const close = () => setValues(null);
  const change = (patch: Partial<Values>) => setValues((v) => v && { ...v, ...patch });

  function open() {
    setProblem(null);
    setValues(user ? { name: user.name, email: user.email, role: user.role, surveys: user.surveys } : blank);
  }

  function save() {
    if (!values) return;
    startTransition(async () => {
      const result = await saveUserAction(user?.id ?? null, values);
      if (!result.ok) return setProblem(result);
      close();
      if (result.data) setLink({ name: values.name, url: result.data });
      else toast("User saved");
    });
  }

  const errors = problem?.errors ?? {};
  return (
    <>
      {user ? (
        <Button variant="ghost" size="icon" aria-label={`Edit ${user.name}`} onClick={open}>
          <Icon name="edit" size={18} />
        </Button>
      ) : (
        <Button variant="accent" size="sm" onClick={open}>
          <Icon name="plus" size={18} /> Add user
        </Button>
      )}
      <Dialog
        open={values !== null}
        onClose={close}
        placement="right"
        className="text-left"
        title={user ? "Edit user" : "Add a user"}
        description={user ? undefined : "You'll get a link to send them, where they choose their own password."}
        footer={
          <>
            <Button variant="outline" size="sm" onClick={close}>
              Cancel
            </Button>
            <Button size="sm" disabled={pending} onClick={save}>
              {pending ? "Saving…" : user ? "Save" : "Add user"}
            </Button>
          </>
        }
      >
        {values && (
          <div className="flex flex-col gap-5">
            {problem && <Alert tone="error">{problem.message}</Alert>}
            <TextInput
              label="Name"
              required
              autoComplete="off"
              value={values.name}
              error={errors.name}
              onChange={(e) => change({ name: e.target.value })}
            />
            <TextInput
              label="Email"
              required={!user}
              type="email"
              autoComplete="off"
              disabled={Boolean(user)}
              hint={user ? "To use another email, remove this user and add them again." : "They sign in with this."}
              value={values.email}
              error={errors.email}
              onChange={(e) => change({ email: e.target.value })}
            />
            <fieldset>
              <legend className="mb-2 text-sm font-semibold">Role</legend>
              <div className="flex flex-col gap-2">
                {roleOrder.map((role) => (
                  <label
                    key={role}
                    className={cn(
                      "flex items-start gap-3 rounded-lg border p-3.5",
                      values.role === role ? "border-blue bg-blue-soft" : "border-line",
                      isYou ? "cursor-not-allowed opacity-70" : "cursor-pointer",
                    )}
                  >
                    <input
                      type="radio"
                      name="role"
                      disabled={isYou}
                      checked={values.role === role}
                      onChange={() => change({ role })}
                      className="mt-1 size-4 shrink-0 accent-blue"
                    />
                    <span>
                      <span className="block text-[15px] font-semibold">{roleInfo[role].name}</span>
                      <span className="block text-[13px] text-muted">{roleInfo[role].description}</span>
                    </span>
                  </label>
                ))}
              </div>
              {isYou && <p className="mt-1.5 text-[13px] text-muted">You can&apos;t change your own role.</p>}
              <FieldError message={errors.role} />
            </fieldset>
            {values.role === "reviewer" && (
              <fieldset>
                <legend className="mb-1 text-sm font-semibold">Surveys they can see</legend>
                {surveys.length === 0 && <p className="text-sm text-muted">Add a survey first.</p>}
                {surveys.map((s) => (
                  <label key={s.id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-2 text-[15px] hover:bg-surface">
                    <input
                      type="checkbox"
                      className="size-4.5 shrink-0 accent-blue"
                      checked={values.surveys.includes(s.id)}
                      onChange={(e) =>
                        change({
                          surveys: e.target.checked ? [...values.surveys, s.id] : values.surveys.filter((id) => id !== s.id),
                        })
                      }
                    />
                    {s.title}
                  </label>
                ))}
                <FieldError message={errors.surveys} />
              </fieldset>
            )}
          </div>
        )}
      </Dialog>
      <SignInLinkDialog link={link} onClose={() => setLink(null)} />
    </>
  );
}
