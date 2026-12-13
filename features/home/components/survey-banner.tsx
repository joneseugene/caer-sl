import { siteConfig } from "@/config/site";
import { routes } from "@/config/routes";
import { ButtonLink, Container } from "@/components/ui";

export function SurveyBanner() {
  return (
    <section className="bg-navy text-white">
      <Container className="flex flex-wrap items-center justify-between gap-6 py-14">
        <div className="flex flex-[1_1_480px] flex-col gap-2">
          <h2 className="font-serif text-[30px] font-semibold">A ranking is only as good as its data</h2>
          <p className="text-white/75">
            Your answers make it fair. It takes about {siteConfig.survey.minutes} minutes.
          </p>
        </div>
        <ButtonLink href={routes.survey} variant="accent" size="lg">
          Take the survey
        </ButtonLink>
      </Container>
    </section>
  );
}
