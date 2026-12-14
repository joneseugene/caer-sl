"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, ConfirmDialog, Icon, useToast } from "@/components/ui";
import { routes } from "@/config/routes";
import { formatMoment, surveyTitle, type SurveyInfo, type SurveyStatus } from "@/features/survey/questionnaire/schedule";
import { useChange } from "../shared/use-change";
import { deleteSurveyAction, endSurveyAction, setSurveyPublishedAction } from "./actions";
import { pickSurveyAction } from "./pick-survey";
import { SurveyDialog } from "./survey-dialog";

type SurveyActionsProps = { survey: SurveyInfo; status: SurveyStatus; responses: number };

/** What an admin can do with one survey. */
export function SurveyActions({ survey, status, responses }: SurveyActionsProps) {
  const router = useRouter();
  const toast = useToast();
  const [asking, setAsking] = useState<"publish" | "unpublish" | "end" | "delete" | null>(null);
  const { run, pending, error, clearError } = useChange();
  const title = surveyTitle(survey);
  const ask = (what: typeof asking) => {
    clearError();
    setAsking(what);
  };
  const close = () => ask(null);
  const dialog = { pending, error, onClose: close };

  async function openQuestionnaire() {
    await pickSurveyAction(survey.id);
    router.push(routes.admin.questionnaire);
  }

  async function copyLink() {
    const link = `${window.location.origin}${routes.surveyStartOf(survey.slug)}`;
    try {
      await navigator.clipboard.writeText(link);
      toast("Survey link copied");
    } catch {
      toast(`Copy this link: ${link}`, "error");
    }
  }

  return (
    <>
      <Button variant="outline" size="sm" onClick={openQuestionnaire}>
        <Icon name="list" size={18} /> Questionnaire
      </Button>
      <SurveyDialog survey={survey} />
      {status !== "draft" && (
        <Button variant="ghost" size="sm" onClick={copyLink}>
          <Icon name="link" size={18} /> Copy link
        </Button>
      )}
      <span className="ml-auto flex flex-wrap gap-2">
        {responses === 0 && (
          <Button variant="ghost" size="icon" aria-label={`Delete ${title}`} onClick={() => ask("delete")}>
            <Icon name="trash" size={18} />
          </Button>
        )}
        {status !== "draft" && (
          <Button variant="ghost" size="sm" onClick={() => ask("unpublish")}>
            Unpublish
          </Button>
        )}
        {status === "open" && (
          <Button variant="outline" size="sm" onClick={() => ask("end")}>
            End now
          </Button>
        )}
        {status === "draft" && (
          <Button variant="accent" size="sm" onClick={() => ask("publish")}>
            Publish
          </Button>
        )}
      </span>

      <ConfirmDialog
        {...dialog}
        open={asking === "publish"}
        title={`Publish ${title}?`}
        confirmLabel="Publish"
        onConfirm={() => run(() => setSurveyPublishedAction(survey.id, true), `${title} is published`, close)}
      >
        <p>
          {survey.startsAt ? `It takes answers from ${formatMoment(survey.startsAt)}` : "It starts taking answers straight away"}
          {survey.endsAt ? `, until ${formatMoment(survey.endsAt)}.` : ". It has no end date, so it stays open until you end it."}
        </p>
      </ConfirmDialog>
      <ConfirmDialog
        {...dialog}
        open={asking === "unpublish"}
        title={`Unpublish ${title}?`}
        confirmLabel="Unpublish"
        onConfirm={() => run(() => setSurveyPublishedAction(survey.id, false), `${title} is a draft again`, close)}
      >
        <p>It disappears from the website, and anyone filling it in now won&apos;t be able to submit. Its responses stay here.</p>
      </ConfirmDialog>
      <ConfirmDialog
        {...dialog}
        open={asking === "end"}
        title={`End ${title} now?`}
        confirmLabel="End survey"
        onConfirm={() => run(() => endSurveyAction(survey.id), `${title} has ended`, close)}
      >
        <p>
          It stops taking answers at once, and anyone filling it in now won&apos;t be able to submit. Its responses stay here. To
          open it again, change its end date.
        </p>
      </ConfirmDialog>
      <ConfirmDialog
        {...dialog}
        open={asking === "delete"}
        danger
        title={`Delete ${title}?`}
        confirmLabel="Delete survey"
        onConfirm={() => run(() => deleteSurveyAction(survey.id), `${title} was deleted`, close)}
      >
        <p>This deletes its whole questionnaire too. It can&apos;t be undone.</p>
      </ConfirmDialog>
    </>
  );
}
