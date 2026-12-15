import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Container, Icon, Skeleton } from "@/components/ui";
import { routes } from "@/config/routes";
import { AudienceTabs, RankingPillars, RankingSteps } from "@/features/home";
import { SURVEY_START_ID } from "@/features/home/components/audience-tabs";
import { StartSurveyForm, SurveyClosed } from "@/features/survey";
import { describeSchedule, nextSurvey, surveyTitle, type SurveyInfo } from "@/features/survey/questionnaire/schedule";
import { listCurrentVersions } from "@/features/legal/server/legal";
import { findSurveyOfSection, getActiveSections, listOpenSurveys, listSurveys } from "@/features/survey/server/survey";

export const metadata: Metadata = { title: "Take the survey" };

export default function SurveyPage({ searchParams }: PageProps<"/survey">) {
  return (
    <>
      {/* First, what each kind of person gets from taking part. */}
      <Suspense>
        <AudienceTabs />
      </Suspense>
      <Container id={SURVEY_START_ID} className="flex max-w-[1080px] flex-col gap-12 pb-18 pt-14">
        <Suspense fallback={<StartSkeleton />}>
          <Surveys searchParams={searchParams} />
        </Suspense>
      </Container>
      {/* Last, what the answers are for. */}
      <Suspense>
        <RankingPillars />
        <RankingSteps />
      </Suspense>
    </>
  );
}

const text = (value: string | string[] | undefined) => (typeof value === "string" ? value : undefined);

/** The survey that was asked for, or the only open one. With several open, people choose. */
async function Surveys({ searchParams }: Pick<PageProps<"/survey">, "searchParams">) {
  const params = await searchParams;
  const sectionSlug = text(params.section);
  const [all, open] = await Promise.all([listSurveys(), listOpenSurveys()]);
  const asked = sectionSlug ? await findSurveyOfSection(sectionSlug) : all.find((s) => s.slug === text(params.survey));

  // Drafts are treated as if they weren't there.
  if (asked?.published) {
    return open.some((s) => s.id === asked.id) ? <StartSurvey survey={asked} section={sectionSlug} /> : <SurveyClosed survey={asked} />;
  }
  if (open.length === 0) return <SurveyClosed survey={nextSurvey(all, new Date())} />;
  if (open.length === 1) return <StartSurvey survey={open[0]} />;
  return <ChooseSurvey surveys={open} />;
}

async function StartSurvey({ survey, section }: { survey: SurveyInfo; section?: string }) {
  const [sections, versions] = await Promise.all([getActiveSections(survey.id), listCurrentVersions()]);
  if (sections.length === 0) return <SurveyClosed />;
  return (
    <>
      <header className="flex max-w-[720px] flex-col gap-3.5">
        <p className="text-[13px] font-semibold uppercase tracking-[0.1em] text-blue">
          {survey.name} · {survey.edition}
        </p>
        <h1 className="font-serif text-[clamp(34px,4.4vw,48px)] font-semibold leading-[1.12]">{survey.headline}</h1>
        <p className="text-lg text-muted">
          {survey.intro} It takes about {survey.minutes} minutes.
        </p>
        {survey.endsAt && <p className="text-[15px] font-semibold">{describeSchedule(survey, "open")}</p>}
      </header>
      <StartSurveyForm
        key={survey.id}
        // The browser doesn't need the questions yet.
        sections={sections.map((s) => ({ ...s, parts: undefined }))}
        consent={survey.consent}
        versions={versions}
        initialSection={section}
      />
    </>
  );
}

function ChooseSurvey({ surveys }: { surveys: SurveyInfo[] }) {
  return (
    <>
      <h1 className="font-serif text-[clamp(34px,4.4vw,48px)] font-semibold leading-[1.12]">Choose a survey</h1>
      <ul className="grid gap-4 md:grid-cols-2">
        {surveys.map((s) => (
          <li key={s.id}>
            <Link
              href={routes.surveyStartOf(s.slug)}
              className="group flex h-full flex-col gap-2 rounded-xl border border-line bg-white p-6 hover:border-line-input"
            >
              <span className="font-serif text-2xl font-semibold leading-tight">{surveyTitle(s)}</span>
              <span className="text-muted">
                {s.intro} It takes about {s.minutes} minutes.
              </span>
              <span className="mt-auto flex items-center justify-between gap-3 pt-3 text-[15px] font-semibold">
                {s.endsAt ? describeSchedule(s, "open") : "Open now"}
                <Icon name="arrowRight" size={20} className="text-blue transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

function StartSkeleton() {
  return (
    <div role="status" className="flex flex-col gap-12">
      <span className="sr-only">Loading…</span>
      <Skeleton className="h-40 max-w-[720px]" />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-3">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-21" />
        ))}
      </div>
    </div>
  );
}
