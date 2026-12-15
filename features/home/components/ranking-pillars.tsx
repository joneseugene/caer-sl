import { Container, Icon, SectionHeading } from "@/components/ui";
import { getSiteContent } from "@/features/site-content/server/site-content";

export async function RankingPillars() {
  const { heading, intro, promiseHeading, promises, pillars } = await getSiteContent("ranking");
  const maxWeight = Math.max(1, ...pillars.map((p) => p.weight));
  return (
    <section id="ranking" className="border-t border-line">
      <Container className="grid gap-10 py-14 md:py-18 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-16">
        <div className="flex flex-col gap-5">
          <SectionHeading>{heading}</SectionHeading>
          {intro && <p className="text-muted">{intro}</p>}
          {promises.length > 0 && (
            <div className="rounded-xl bg-yellow-soft p-5">
              <h3 className="mb-3 font-bold">{promiseHeading}</h3>
              <ul className="flex flex-col gap-2.5 text-base">
                {promises.map((p, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <Icon name="check" size={18} strokeWidth={2.6} className="mt-1 shrink-0" />
                    {p.text}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <ul className="flex min-w-0 flex-col divide-y divide-line">
          {pillars.map((p, i) => (
            <li key={i} className="flex gap-4 py-4.5 first:pt-0 last:pb-0">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-blue-soft text-blue">
                <Icon name={p.icon} size={22} />
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-bold leading-snug">{p.name}</h3>
                  <span className="font-bold tabular-nums">{p.weight}%</span>
                </div>
                <p className="text-base leading-snug text-muted">{p.question}</p>
                <div className="mt-2 h-2 rounded-full bg-surface" aria-hidden="true">
                  <div className="h-2 rounded-full bg-yellow" style={{ width: `${(p.weight / maxWeight) * 100}%` }} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
