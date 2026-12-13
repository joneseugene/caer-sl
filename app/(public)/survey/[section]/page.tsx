import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { routes } from "@/config/routes";
import { ButtonLink, Card, Container, Icon } from "@/components/ui";
import { getSection, surveySections } from "@/features/survey";

export function generateStaticParams() {
  return surveySections.map((s) => ({ section: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/survey/[section]">): Promise<Metadata> {
  const section = getSection((await params).section);
  return { title: section ? `Section ${section.letter}: ${section.title}` : "Survey" };
}

/**
 * Entry point for one respondent section. The section's questions
 * (Part 1 and Part 2) plug in here as the next feature.
 */
export default async function SurveySectionPage({ params }: PageProps<"/survey/[section]">) {
  const section = getSection((await params).section);
  if (!section) notFound();

  return (
    <Container className="flex max-w-[800px] flex-col gap-8 py-14">
      <ButtonLink href={routes.survey} variant="ghost" className="self-start px-0">
        <Icon name="arrowLeft" size={18} /> Change section
      </ButtonLink>
      <header className="flex flex-col gap-2">
        <p className="text-[13px] font-semibold uppercase tracking-[0.1em] text-brand-green">
          Section {section.letter}
        </p>
        <h1 className="font-serif text-[clamp(30px,4vw,42px)] font-semibold leading-tight">
          {section.title}
        </h1>
      </header>
      <Card className="flex flex-col gap-2">
        <p className="font-semibold">The questions for this section are coming next.</p>
        <p className="text-muted">
          Part 1 covers who you are. Part 2 asks for the facts only your group can supply.
        </p>
      </Card>
    </Container>
  );
}
