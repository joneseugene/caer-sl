import type { Metadata } from "next";
import { Suspense } from "react";
import { siteConfig } from "@/config/site";
import { Container, EmptyState, Skeleton } from "@/components/ui";
import { StartSurveyForm } from "@/features/survey";
import { getOpenSurvey } from "@/features/survey/server/survey";

export const metadata: Metadata = { title: siteConfig.survey.name };

export default function SurveyPage({ searchParams }: PageProps<"/survey">) {
  const { survey } = siteConfig;
  return (
    <Container className="flex max-w-[1080px] flex-col gap-12 pb-18 pt-14">
      <header className="flex max-w-[720px] flex-col gap-3.5">
        <p className="text-[13px] font-semibold uppercase tracking-[0.1em] text-blue">
          {survey.name} · {survey.cycle}
        </p>
        <h1 className="font-serif text-[clamp(34px,4.4vw,48px)] font-semibold leading-[1.12]">
          Your experience shapes how Sierra Leone&apos;s universities are ranked
        </h1>
        <p className="text-lg text-muted">
          Tell us what happens to graduates after campus. It takes about {survey.minutes} minutes.
        </p>
      </header>
      <Suspense fallback={<StartSkeleton />}>
        <StartSurvey searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}

async function StartSurvey({ searchParams }: Pick<PageProps<"/survey">, "searchParams">) {
  const [{ section }, survey] = await Promise.all([searchParams, getOpenSurvey()]);
  if (survey.length === 0) {
    return (
      <EmptyState icon="clipboard" title="The survey isn't open right now">
        Please check back soon.
      </EmptyState>
    );
  }
  return (
    <StartSurveyForm
      // The browser doesn't need the questions yet.
      sections={survey.map((s) => ({ ...s, parts: undefined }))}
      initialSection={typeof section === "string" ? section : undefined}
    />
  );
}

function StartSkeleton() {
  return (
    <div role="status" className="grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-3">
      <span className="sr-only">Loading…</span>
      {Array.from({ length: 6 }, (_, i) => (
        <Skeleton key={i} className="h-21" />
      ))}
    </div>
  );
}
