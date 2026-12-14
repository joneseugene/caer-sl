"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, ConfirmDialog, Icon } from "@/components/ui";
import { routes } from "@/config/routes";
import type { SectionInfo } from "@/features/survey/questionnaire";
import { deleteSectionAction, setSectionActiveAction } from "./actions";
import { useChange } from "../shared/use-change";

type SectionActionsProps = { section: Pick<SectionInfo, "slug" | "title" | "active">; responses: number };

/** Activate, deactivate or delete a section. */
export function SectionActions({ section, responses }: SectionActionsProps) {
  const { slug, title, active } = section;
  const router = useRouter();
  const [asking, setAsking] = useState<"status" | "delete" | null>(null);
  const { run, pending, error, clearError } = useChange();
  const ask = (what: typeof asking) => {
    clearError();
    setAsking(what);
  };
  const close = () => ask(null);

  return (
    <>
      {responses === 0 && (
        <Button variant="outline" size="sm" className="bg-white" onClick={() => ask("delete")}>
          <Icon name="trash" size={18} /> Delete
        </Button>
      )}
      <Button variant={active ? "outline" : "accent"} size="sm" className={active ? "bg-white" : ""} onClick={() => ask("status")}>
        {active ? "Deactivate" : "Activate"}
      </Button>

      <ConfirmDialog
        open={asking === "status"}
        title={active ? `Deactivate ${title}?` : `Activate ${title}?`}
        confirmLabel={active ? "Deactivate" : "Activate"}
        pending={pending}
        error={error}
        onClose={close}
        onConfirm={() =>
          run(() => setSectionActiveAction(slug, !active), active ? `${title} is now inactive` : `${title} is now active`, close)
        }
      >
        <p>
          {active
            ? "It disappears from the public survey, and anyone filling it in now won't be able to submit. Responses you already have stay in the admin area."
            : "It appears on the public survey straight away, with all its active questions."}
        </p>
      </ConfirmDialog>
      <ConfirmDialog
        open={asking === "delete"}
        danger
        title={`Delete ${title}?`}
        confirmLabel="Delete section"
        pending={pending}
        error={error}
        onClose={close}
        onConfirm={() =>
          run(
            () => deleteSectionAction(slug),
            `${title} was deleted`,
            () => {
              close();
              router.push(routes.admin.questionnaire);
            },
          )
        }
      >
        <p>This deletes the section and all its questions. It can&apos;t be undone.</p>
      </ConfirmDialog>
    </>
  );
}
