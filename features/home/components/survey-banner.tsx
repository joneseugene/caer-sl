import { routes } from "@/config/routes";
import { ButtonLink, Container } from "@/components/ui";

export function SurveyBanner() {
  return (
    <section className="bg-navy text-white">
      <Container className="flex flex-col gap-6 py-12 sm:flex-row sm:items-center sm:justify-between md:py-14">
        <div className="flex flex-col gap-2">
          <h2 className="text-balance font-serif text-[clamp(26px,3vw,32px)] font-semibold leading-tight">Your answers make the ranking fair</h2>
          <p className="text-white/75">You don&apos;t need an account. Pick who you are and begin.</p>
        </div>
        <ButtonLink href={routes.survey} variant="accent" size="lg" className="shrink-0">
          Take the survey
        </ButtonLink>
      </Container>
    </section>
  );
}
