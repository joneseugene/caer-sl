import { Container, SectionHeading } from "@/components/ui";
import { pillars, principles } from "../data/content";

const maxWeight = Math.max(...pillars.map((p) => p.weight));

export function RankingPillars() {
  return (
    <section id="ranking">
      <Container className="flex flex-wrap gap-14 py-18">
        <div className="flex flex-[1_1_320px] flex-col gap-4">
          <SectionHeading>How universities are measured</SectionHeading>
          <p className="text-muted">Six pillars, published in full before every cycle.</p>
          <ul className="mt-1 flex flex-wrap gap-2">
            {principles.map((p) => (
              <li key={p} className="rounded-full border border-line-strong px-3.5 py-1.5 text-sm font-semibold">
                {p}
              </li>
            ))}
          </ul>
        </div>
        <dl className="flex min-w-0 flex-[999_1_520px] flex-col gap-4">
          {pillars.map((p) => (
            <div key={p.name} className="flex flex-col gap-1.5">
              <div className="flex justify-between text-[15px] font-semibold">
                <dt>{p.name}</dt>
                <dd>{p.weight}%</dd>
              </div>
              <div className="h-2.5 rounded-full bg-surface" aria-hidden="true">
                <div
                  className="h-2.5 rounded-full bg-yellow"
                  style={{ width: `${(p.weight / maxWeight) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
