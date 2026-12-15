import Link from "next/link";
import { Badge, Card, EmptyState, PersonPhoto } from "@/components/ui";
import { routes } from "@/config/routes";
import { requireAdmin } from "@/features/auth/server";
import { PageHeader } from "../shared/page-header";
import { listTeam } from "./server/team";
import { TeamActions } from "./team-actions";
import { TeamDialog } from "./team-dialog";

/** The people on the public Team page, in their order there. */
export async function TeamAdminPage() {
  await requireAdmin();
  const team = await listTeam();

  return (
    <>
      <PageHeader
        title="Team"
        description={
          <>
            Shown on the{" "}
            <Link href={routes.team} className="text-blue hover:underline">
              Team page
            </Link>{" "}
            in this order. Use the arrows to move people.
          </>
        }
        actions={<TeamDialog />}
      />
      {team.length ? (
        <Card padding="none">
          <ol className="divide-y divide-line">
            {team.map((person, i) => (
              <li key={person.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
                <span className="w-6 text-right text-sm text-muted">{i + 1}</span>
                <PersonPhoto
                  name={person.name}
                  src={person.hasPhoto ? routes.teamPhoto(person.id, +person.updatedAt) : null}
                  className="size-11 text-sm"
                />
                <span className="flex min-w-40 flex-1 flex-col">
                  <span className="font-semibold">{person.name}</span>
                  <span className="text-[13px] text-muted">{person.role}</span>
                </span>
                <Badge tone={person.active ? "blue" : "yellow"}>{person.active ? "Shown" : "Hidden"}</Badge>
                <TeamActions person={person} isFirst={i === 0} isLast={i === team.length - 1} />
              </li>
            ))}
          </ol>
        </Card>
      ) : (
        <Card>
          <EmptyState icon="family" title="No one on the team yet">
            Add people, and they appear on the Team page.
          </EmptyState>
        </Card>
      )}
    </>
  );
}
