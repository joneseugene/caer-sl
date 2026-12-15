import { Suspense } from "react";
import { Container, EmptyState, Icon, PersonPhoto, SectionHeading, Skeleton } from "@/components/ui";
import { routes } from "@/config/routes";
import { getSiteContent } from "@/features/site-content/server/site-content";
import { listShownTeam } from "./server/team";

/** The people behind CAER-SL, in the order admins set, on the home page. */
export function TeamSection() {
  return (
    <section id="team" className="border-t border-line">
      <Container className="flex flex-col gap-10 py-14 md:py-18">
        <Suspense fallback={<TeamSkeleton />}>
          <TeamList />
        </Suspense>
      </Container>
    </section>
  );
}

async function TeamList() {
  const [team, { heading, intro }] = await Promise.all([listShownTeam(), getSiteContent("team")]);
  return (
    <>
      <header className="flex max-w-[720px] flex-col gap-3">
        <SectionHeading className="text-balance">{heading}</SectionHeading>
        {intro && <p className="whitespace-pre-line text-lg text-muted">{intro}</p>}
      </header>
      {team.length ? (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {team.map((person) => (
            <li key={person.id} className="flex flex-col items-center gap-4 rounded-xl border border-line bg-white p-6 text-center">
              <PersonPhoto
                name={person.name}
                src={person.hasPhoto ? routes.teamPhoto(person.id, +person.updatedAt) : null}
                className="size-32 text-3xl"
              />
              <div className="flex flex-col gap-1">
                <h3 className="text-xl font-bold leading-snug">{person.name}</h3>
                <p className="font-semibold text-blue">{person.role}</p>
              </div>
              {person.bio && <p className="whitespace-pre-line text-[15px] text-muted">{person.bio}</p>}
              {person.url && (
                <a
                  href={person.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-auto inline-flex items-center gap-1.5 text-[15px] font-semibold text-blue hover:underline"
                >
                  Profile <Icon name="external" size={16} />
                  <span className="sr-only">of {person.name}</span>
                </a>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon="family" title="Our team will be here soon" />
      )}
    </>
  );
}

function TeamSkeleton() {
  return (
    <div role="status" className="flex flex-col gap-10">
      <span className="sr-only">Loading…</span>
      <Skeleton className="h-14 max-w-[420px]" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-80" />
        ))}
      </div>
    </div>
  );
}
