import type { ReactNode } from "react";
import { ButtonLink, Container, Icon, SectionHeading, type IconName } from "@/components/ui";
import { cn } from "@/lib/cn";
import { siteHref } from "@/features/site-content/links";
import { getSiteContent } from "@/features/site-content/server/site-content";
import { WorkArt } from "./work-art";

/**
 * "What we do": each area on its own row, its picture and words taking turns
 * on the left and right. On phones the picture sits above the words.
 */
export async function Services() {
  const { heading, programmes, focusHeading, focusAreas } = await getSiteContent("work");
  return (
    <section id="work" className="overflow-hidden">
      <Container className="flex flex-col gap-14 py-14 md:gap-20 md:py-22">
        <SectionHeading className="text-center">{heading}</SectionHeading>

        <ol className="flex flex-col gap-16 md:gap-24">
          {programmes.map((p, i) => (
            <Row key={i} index={i} icon={p.icon} title={p.title} body={p.body}>
              {p.actionLabel && p.actionHref && (
                <ButtonLink href={siteHref(p.actionHref)} variant="outline" className="self-start">
                  {p.actionLabel}
                  <Icon name="arrowRight" size={18} />
                </ButtonLink>
              )}
            </Row>
          ))}
        </ol>

        {focusAreas.length > 0 && (
          <>
            <p className="flex items-center gap-4 text-sm font-semibold uppercase tracking-[0.12em] text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
              {focusHeading}
            </p>
            <ol start={programmes.length + 1} className="flex flex-col gap-16 md:gap-24">
              {focusAreas.map((a, i) => (
                <Row key={i} index={programmes.length + i} icon={a.icon} title={a.title} body={a.body} />
              ))}
            </ol>
          </>
        )}
      </Container>
    </section>
  );
}

/** Even rows put the picture on the left, odd rows on the right. */
function Row({ index, icon, title, body, children }: { index: number; icon: IconName; title: string; body: string; children?: ReactNode }) {
  const flipped = index % 2 === 1;
  return (
    <li className="grid items-center gap-8 md:grid-cols-2 md:gap-12 lg:gap-20">
      <div
        className={cn(
          "relative isolate rounded-3xl p-6 sm:p-10 md:p-8 lg:p-10",
          flipped ? "bg-yellow-soft md:order-last" : "bg-blue-soft",
        )}
      >
        {/* A tilted card behind the picture, for depth. */}
        <div
          aria-hidden="true"
          className={cn(
            "absolute inset-0 -z-10 rounded-3xl border border-line",
            flipped ? "-rotate-2 translate-x-2 translate-y-2" : "rotate-2 -translate-x-2 translate-y-2",
          )}
        />
        <WorkArt icon={icon} className="mx-auto h-auto w-full max-w-[460px]" />
      </div>
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-navy text-yellow">
            <Icon name={icon} size={22} />
          </span>
          <span className="font-serif text-2xl font-semibold tabular-nums text-line-input" aria-hidden="true">
            {String(index + 1).padStart(2, "0")}
          </span>
        </div>
        <h3 className="text-balance font-serif text-[clamp(24px,2.6vw,32px)] font-semibold leading-tight">{title}</h3>
        <p className="whitespace-pre-line text-[17px] leading-relaxed text-muted">{body}</p>
        {children}
      </div>
    </li>
  );
}
