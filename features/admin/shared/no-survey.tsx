import { ButtonLink, Card, EmptyState } from "@/components/ui";
import { routes } from "@/config/routes";
import { getCurrentUser } from "@/features/auth/server";
import { PageHeader } from "./page-header";

/** Shown when there is no survey this person can see. */
export async function NoSurvey({ title }: { title: string }) {
  const isAdmin = (await getCurrentUser())?.role === "admin";
  return (
    <>
      <PageHeader title={title} />
      <Card padding="none">
        <EmptyState
          icon="clipboard"
          title="No survey to show"
          action={
            isAdmin && (
              <ButtonLink href={routes.admin.surveys} size="sm">
                Add a survey
              </ButtonLink>
            )
          }
        >
          {isAdmin ? "Add your first survey to get started." : "You haven't been given access to a survey yet. Ask an admin to add one."}
        </EmptyState>
      </Card>
    </>
  );
}
