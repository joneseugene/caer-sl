import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { routes } from "@/config/routes";
import { ButtonLink, Card, Container, Icon } from "@/components/ui";
import { getSection, surveySections } from "@/features/survey";
import { SectionForm } from "@/features/survey/components/section-form";
import { getRespondentSession } from "@/features/survey/server/respondent-session";

export function generateStaticParams() {
  return surveySections.map((s) => ({ section: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/survey/[section]">): Promise<Metadata> {
  const section = getSection((await params).section);
  return { title: section ? `Section ${section.letter}: ${section.title}` : "Survey" };
}

export default async function SurveySectionPage({ params }: PageProps<"/survey/[section]">) {
  const section = getSection((await params).section);
  if (!section) notFound();

  return (
    <Container className="flex max-w-[880px] flex-col gap-8 py-12">
      <ButtonLink href={routes.surveyStart(section.slug)} variant="ghost" className="self-start px-0">
        <Icon name="arrowLeft" size={18} /> Change section
      </ButtonLink>
      <header className="flex items-center gap-4">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-yellow-soft text-navy">
          <Icon name={section.icon} size={28} />
        </span>
        <div>
          <p className="text-[13px] font-semibold uppercase tracking-[0.1em] text-brand-green">Section {section.letter}</p>
          <h1 className="font-serif text-[clamp(28px,4vw,40px)] font-semibold leading-tight">{section.title}</h1>
        </div>
      </header>
      <Suspense fallback={<p className="text-muted">Loading the questions…</p>}>
        <SectionGate slug={section.slug} />
      </Suspense>
    </Container>
  );
}

/** Only someone who confirmed consent and email for this section sees the form. */
async function SectionGate({ slug }: { slug: string }) {
  const session = await getRespondentSession();
  if (session?.section !== slug) {
    return (
      <Card className="flex flex-col items-start gap-3">
        <p className="font-semibold">Before you start, please confirm your consent and email.</p>
        <p className="text-muted">It takes a few seconds and makes sure each person answers once.</p>
        <ButtonLink href={routes.surveyStart(slug)}>Continue</ButtonLink>
      </Card>
    );
  }
  return <SectionForm slug={slug} />;
}
