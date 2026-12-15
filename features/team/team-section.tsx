import { Suspense } from "react";
import { Container, EmptyState, Icon, PersonPhoto, ReadMore, SectionHeading, Skeleton } from "@/components/ui";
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
          {team.map((person) => {
            const photo = person.hasPhoto ? routes.teamPhoto(person.id, +person.updatedAt) : null;
            return (
              <li
                key={person.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition duration-200 hover:border-line-strong motion-safe:hover:-translate-y-1"
              >
                {/* A band in the site's colours for the photo to sit on. */}
                <div aria-hidden="true" className="h-24 bg-linear-to-br from-navy via-navy to-blue" />
                <div className="flex flex-1 flex-col items-center gap-4 px-6 pb-6">
                  <PersonPhoto name={person.name} src={photo} className="-mt-16 size-32 text-3xl ring-4 ring-white" />
                  {/* One line each, so every card's text starts at the same height. The details show them whole. */}
                  <div className="flex w-full min-w-0 flex-col items-center gap-2">
                    <h3 className="w-full truncate text-center text-lg font-bold leading-snug" title={person.name}>
                      {person.name}
                    </h3>
                    <p
                      className="max-w-full truncate rounded-full bg-yellow-soft px-3 py-1 text-xs font-semibold uppercase tracking-wider text-navy"
                      title={person.role}
                    >
                      {person.role}
                    </p>
                  </div>
                  <ReadMore
                    always
                    align="center"
                    label="View details"
                    lines={3}
                    title={person.name}
                    description={person.role}
                    className="w-full flex-1 gap-5"
                    textClassName="whitespace-pre-line text-[15px] leading-relaxed text-muted"
                    footerClassName="border-t border-line pt-4"
                    buttonClassName="inline-flex items-center gap-1.5 rounded-sm text-sm font-semibold text-blue hover:text-navy focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue"
                    full={<PersonDetail name={person.name} role={person.role} bio={person.bio} url={person.url} photo={photo} />}
                  >
                    {person.bio}
                  </ReadMore>
                </div>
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

type PersonDetailProps = { name: string; role: string; bio: string | null; url: string | null; photo: string | null };

/** Everything about someone, in the "View details" dialog: the optional parts only show here. */
function PersonDetail({ name, role, bio, url, photo }: PersonDetailProps) {
  return (
    <div className="flex flex-col items-center gap-6 text-center">
      <div className="flex flex-col items-center gap-3">
        <PersonPhoto name={name} src={photo} className="size-44 text-5xl ring-4 ring-yellow-soft" />
        <p className="rounded-full bg-yellow-soft px-3 py-1 text-xs font-semibold uppercase tracking-wider text-navy">{role}</p>
      </div>
      {bio ? (
        <p className="whitespace-pre-line text-left text-base leading-relaxed text-muted">{bio}</p>
      ) : (
        <p className="text-base text-muted">No biography yet.</p>
      )}
      {url && (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full border border-line-strong px-4 py-2 text-sm font-semibold text-navy transition-colors hover:border-blue hover:text-blue focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue"
        >
          View profile <Icon name="external" size={16} />
          <span className="sr-only">of {name}</span>
        </a>
      )}
    </div>
  );
}

function TeamSkeleton() {
  return (
    <div role="status" className="flex flex-col gap-10">
      <span className="sr-only">Loading…</span>
      <Skeleton className="h-14 max-w-[420px]" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-96" />
        ))}
      </div>
    </div>
  );
}
