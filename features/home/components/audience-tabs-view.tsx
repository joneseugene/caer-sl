"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { ButtonLink, Container, Icon, SectionHeading } from "@/components/ui";
import { cn } from "@/lib/cn";
import { audienceIds, type AudiencesContent } from "@/features/site-content/defaults";
import { AudienceArt } from "./audience-art";

/** People say who they are, and the section talks to them. */
export function AudienceTabsView({ content }: { content: AudiencesContent }) {
  const audiences = content.items.map((a, i) => ({ ...a, id: audienceIds[i] })).filter((a) => a.id);
  const [index, setIndex] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const chosen = audiences[index];

  function onKeyDown(event: KeyboardEvent) {
    const last = audiences.length - 1;
    const next = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setIndex(next);
    tabs.current[next]?.focus();
  }

  return (
    <section id="for-you" className="border-y border-line bg-surface">
      <Container className="flex flex-col gap-7 py-14 md:gap-8 md:py-18">
        <div className="flex flex-col gap-2">
          <SectionHeading id="for-you-heading">{content.heading}</SectionHeading>
          {content.intro && <p className="text-muted">{content.intro}</p>}
        </div>
        <div
          role="tablist"
          aria-labelledby="for-you-heading"
          onKeyDown={onKeyDown}
          className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6"
        >
          {audiences.map((a, i) => {
            const on = i === index;
            return (
              <button
                key={a.id}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`tab-${a.id}`}
                aria-selected={on}
                aria-controls="for-you-panel"
                tabIndex={on ? 0 : -1}
                onClick={() => setIndex(i)}
                className={cn(
                  "flex min-h-12 cursor-pointer items-center gap-2 rounded-lg border px-2.5 text-left text-sm font-semibold min-[360px]:gap-2.5 min-[360px]:px-3 min-[360px]:text-[15px] transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue",
                  on ? "border-navy bg-navy text-white" : "border-line-strong bg-white hover:border-line-input",
                )}
              >
                <Icon name={a.icon} size={20} className={cn("shrink-0", on ? "text-yellow" : "text-blue")} />
                {a.label}
              </button>
            );
          })}
        </div>
        <div
          key={chosen.id}
          role="tabpanel"
          id="for-you-panel"
          aria-labelledby={`tab-${chosen.id}`}
          className="grid animate-[rise-in_240ms_ease-out] overflow-hidden rounded-2xl border border-line bg-white motion-reduce:animate-none md:min-h-[370px] md:grid-cols-2"
        >
          <div className="flex items-center justify-center bg-blue-soft p-5 sm:p-8 md:order-2">
            <AudienceArt id={chosen.id} className="h-auto w-full max-w-[420px]" />
          </div>
          <div className="flex flex-col justify-center gap-5 p-6 sm:p-8 lg:p-10">
            <h3 className="text-balance font-serif text-[clamp(24px,2.6vw,30px)] font-semibold leading-tight">{chosen.title}</h3>
            <ul className="flex flex-col gap-3">
              {[chosen.point1, chosen.point2, chosen.point3].map((point, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-yellow">
                    <Icon name="check" size={15} strokeWidth={3} />
                  </span>
                  {point}
                </li>
              ))}
            </ul>
            <ButtonLink href={chosen.actionHref} size="lg" className="mt-1 sm:self-start">
              {chosen.actionLabel} <Icon name="arrowRight" size={18} />
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
