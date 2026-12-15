import { routes } from "@/config/routes";
import { ButtonLink, Container } from "@/components/ui";
import { getSiteContent } from "@/features/site-content/server/site-content";

export async function SurveyBanner() {
  const { heading, text, buttonLabel } = await getSiteContent("surveyBanner");
  return (
    <section className="bg-navy text-white">
      <Container className="flex flex-col gap-6 py-12 sm:flex-row sm:items-center sm:justify-between md:py-14">
        <div className="flex flex-col gap-2">
          <h2 className="text-balance font-serif text-[clamp(26px,3vw,32px)] font-semibold leading-tight">{heading}</h2>
          {text && <p className="text-white/75">{text}</p>}
        </div>
        <ButtonLink href={routes.survey} variant="accent" size="lg" className="shrink-0">
          {buttonLabel}
        </ButtonLink>
      </Container>
    </section>
  );
}
