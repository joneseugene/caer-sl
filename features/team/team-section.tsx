import { Suspense } from "react";
import { Container, EmptyState, Icon, PersonPhoto, ReadMore, SectionHeading, Skeleton } from "@/components/ui";
import { routes } from "@/config/routes";
import { cn } from "@/lib/cn";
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
          {team.map((person) => {
            const photo = person.hasPhoto ? routes.teamPhoto(person.id, +person.updatedAt) : null;
            return (
              <li key={person.id} className="flex flex-col items-center gap-4 rounded-xl border border-line bg-white p-6 text-center">
                <PersonPhoto name={person.name} src={photo} className="size-32 text-3xl ring-4 ring-surface" />
                {/* One line each, so every card's text starts at the same height. The details show them whole. */}
                <div className="flex w-full min-w-0 flex-col gap-0.5">
                  <h3 className="truncate text-lg font-bold leading-snug" title={person.name}>
                    {person.name}
                  </h3>
                  <p className="truncate text-xs font-semibold uppercase tracking-wider text-blue" title={person.role}>
                    {person.role}
                  </p>
                </div>
                <ReadMore
                  always
                  label="View details"
                  lines={3}
                  title={person.name}
                  description={person.role}
                  className="w-full flex-1 items-center gap-4"
                  textClassName="whitespace-pre-line text-[15px] text-muted"
                  full={<PersonDetail name={person.name} bio={person.bio} url={person.url} photo={photo} />}
                >
                  {person.bio}
                </ReadMore>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState icon="family" title="Our team will be here soon" />
      )}
    </>
  );
}

type PersonDetailProps = { name: string; bio: string | null; url: string | null; photo: string | null };

/** Everything about someone, in the "View details" dialog: the optional parts only show here. */
function PersonDetail({ name, bio, url, photo }: PersonDetailProps) {
  return (
    <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:items-start sm:text-left">
      <PersonPhoto name={name} src={photo} className="size-40 text-4xl ring-4 ring-surface" />
      <div className="flex min-w-0 flex-col gap-4">
        {bio ? (
          <p className="whitespace-pre-line text-base leading-relaxed text-muted">{bio}</p>
        ) : (
          <p className="text-base text-muted">No biography yet.</p>
        )}
        {url && <ProfileLink name={name} url={url} />}
      </div>
    </div>
  );
}

function ProfileLink({ name, url, className }: { name: string; url: string; className?: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn("inline-flex items-center gap-1.5 text-[15px] font-semibold text-blue hover:underline", className)}
    >
      Profile <Icon name="external" size={16} />
      <span className="sr-only">of {name}</span>
    </a>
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
