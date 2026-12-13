import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { routes } from "@/config/routes";
import { ButtonLink, Container, Icon } from "@/components/ui";
import { getSection, surveySections } from "@/features/survey";
import { ClearDraft } from "@/features/survey/components/section-form";

export const metadata: Metadata = { title: "Thank you" };

export function generateStaticParams() {
  return surveySections.map((s) => ({ section: s.slug }));
}

export default async function ThankYouPage({ params }: PageProps<"/survey/[section]/thank-you">) {
  const section = getSection((await params).section);
  if (!section) notFound();
  return (
    <Container className="flex max-w-[640px] flex-col items-center gap-5 py-24 text-center">
      <ClearDraft slug={section.slug} />
      <span className="flex size-16 items-center justify-center rounded-full bg-yellow text-navy">
        <Icon name="check" size={32} />
      </span>
      <h1 className="font-serif text-4xl font-semibold">Thank you</h1>
      <p className="text-lg text-muted">
        Your answers for Section {section.letter}, {section.title}, are in. They help make the national ranking fair.
      </p>
      <p className="text-[15px] text-muted">Belong to another group too? You can complete that section separately.</p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        <ButtonLink href={routes.survey} variant="outline">Answer another section</ButtonLink>
        <ButtonLink href={routes.home}>Back to the home page</ButtonLink>
      </div>
    </Container>
  );
}
