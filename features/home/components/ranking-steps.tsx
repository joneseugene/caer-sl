import { Container, Icon, SectionHeading } from "@/components/ui";
import { cn } from "@/lib/cn";
import { steps } from "../data/content";

/** From the survey to the results. Runs down on small screens and across on large ones. */
export function RankingSteps() {
  return (
    <section id="how" className="border-y border-line bg-surface">
      <Container className="flex flex-col gap-8 py-14 md:gap-10 md:py-18">
        <SectionHeading>From your answers to the ranking</SectionHeading>
        <ol className="grid lg:grid-cols-4">
          {steps.map((s, i) => {
            const last = i === steps.length - 1;
            return (
              <li key={s.title} className={cn("relative flex gap-5 lg:flex-col lg:pr-8", !last && "pb-8 lg:pb-0")}>
                {!last && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-[27px] top-14 w-0.5 bg-line-strong lg:bottom-auto lg:left-14 lg:right-0 lg:top-[27px] lg:h-0.5 lg:w-auto"
                  />
                )}
                <span className={cn("relative flex size-14 shrink-0 items-center justify-center rounded-full", last ? "bg-yellow" : "bg-navy text-yellow")}>
                  <Icon name={s.icon} />
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="text-[19px] font-bold leading-snug">{s.title}</h3>
                  <p className="text-base text-muted">{s.body}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </Container>
    </section>
  );
}
