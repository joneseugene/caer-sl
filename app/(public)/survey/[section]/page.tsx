import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { routes } from "@/config/routes";
import { ButtonLink, Card, Container, Icon, Skeleton } from "@/components/ui";
import { SectionForm, SurveyClosed } from "@/features/survey";
import type { SurveySection } from "@/features/survey/questionnaire";
import { formatMoment } from "@/features/survey/questionnaire/schedule";
import { getRespondentSession, mustAgreeFirst } from "@/features/survey/server/respondent-session";
import { findSurveyOfSection, getOpenSection } from "@/features/survey/server/survey";

type Props = PageProps<"/survey/[section]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const section = (await getOpenSection((await params).section))?.section;
  return { title: section ? `Section ${section.letter}: ${section.title}` : "Survey" };
}

export default function SurveySectionPage({ params }: Props) {
  return (
    <Container className="flex max-w-[880px] flex-col gap-8 py-12">
      <Suspense fallback={<SectionSkeleton />}>
        <Section params={params} />
      </Suspense>
    </Container>
  );
}

async function Section({ params }: Pick<Props, "params">) {
  const { section: slug } = await params;
  const open = await getOpenSection(slug);
  if (!open) {
    const closed = await findSurveyOfSection(slug);
    if (!closed?.published) notFound();
    return <SurveyClosed survey={closed} />;
  }
  const { survey, section } = open;

  return (
    <>
      <ButtonLink href={routes.surveyStart(section.slug)} variant="ghost" className="self-start px-0">
        <Icon name="arrowLeft" size={18} /> Change section
      </ButtonLink>
      <header className="flex items-center gap-4">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-yellow-soft text-navy">
          <Icon name={section.icon} size={28} />
        </span>
        <div>
          <p className="text-[13px] font-semibold uppercase tracking-[0.1em] text-blue">Section {section.letter}</p>
          <h1 className="font-serif text-[clamp(28px,4vw,40px)] font-semibold leading-tight">{section.title}</h1>
          {survey.endsAt && <p className="text-[15px] text-muted">Submit before {formatMoment(survey.endsAt)}.</p>}
        </div>
      </header>
      <SectionGate section={section} />
    </>
  );
}

/** Only someone who confirmed consent and email for this section sees the form. */
async function SectionGate({ section }: { section: SurveySection }) {
  const session = await getRespondentSession();
  if (session?.section !== section.slug || (await mustAgreeFirst(session))) {
    return (
      <Card className="flex flex-col items-start gap-3">
        <p className="font-semibold">Before you start, please confirm your agreement and email.</p>
        <p className="text-muted">It takes a few seconds and makes sure each person answers this section once.</p>
        <ButtonLink href={routes.surveyStart(section.slug)}>Continue</ButtonLink>
      </Card>
    );
  }
  return <SectionForm section={section} email={session.email} />;
}

function SectionSkeleton() {
  return (
    <div role="status" className="flex flex-col gap-8">
      <span className="sr-only">Loading the questions…</span>
      <Skeleton className="h-14 w-72" />
      <Skeleton className="h-96" />
    </div>
  );
}
