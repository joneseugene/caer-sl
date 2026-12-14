import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { routes } from "@/config/routes";
import { ButtonLink, Container, Icon } from "@/components/ui";
import { ClearDraft } from "@/features/survey";
import { findSection } from "@/features/survey/questionnaire";
import { findSurveyOfSection, getSurvey } from "@/features/survey/server/survey";

export const metadata: Metadata = { title: "Thank you" };

type Props = PageProps<"/survey/[section]/thank-you">;

export default function ThankYouPage({ params }: Props) {
  return (
    <Container className="flex max-w-[640px] flex-col items-center gap-5 py-24 text-center">
      <Suspense fallback={null}>
        <ThankYou params={params} />
      </Suspense>
    </Container>
  );
}

async function ThankYou({ params }: Pick<Props, "params">) {
  const { section: slug } = await params;
  const survey = await findSurveyOfSection(slug);
  const section = survey && findSection(await getSurvey(survey.id), slug);
  if (!survey || !section) notFound();
  return (
    <>
      <ClearDraft slug={section.slug} />
      <span className="flex size-16 items-center justify-center rounded-full bg-yellow text-navy">
        <Icon name="check" size={32} />
      </span>
      <h1 className="font-serif text-4xl font-semibold">Thank you</h1>
      <p className="text-lg text-muted">
        Your answers for Section {section.letter}, {section.title}, are in.
      </p>
      <p className="text-[15px] text-muted">Belong to another group too? You can complete that section separately.</p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        <ButtonLink href={routes.surveyStartOf(survey.slug)} variant="outline">Answer another section</ButtonLink>
        <ButtonLink href={routes.home}>Back to the home page</ButtonLink>
      </div>
    </>
  );
}
