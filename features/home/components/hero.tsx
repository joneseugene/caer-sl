import Link from "next/link";
import { siteConfig } from "@/config/site";
import { routes } from "@/config/routes";
import { ButtonLink, Container, Icon } from "@/components/ui";

export function Hero() {
  return (
    <Container className="flex flex-wrap items-center gap-14 py-20 md:py-24">
      <div className="flex min-w-0 flex-[999_1_520px] flex-col gap-5">
        <p className="text-sm font-semibold text-muted">{siteConfig.fullName}</p>
        <h1 className="font-serif text-[clamp(38px,5vw,60px)] font-semibold leading-[1.08]">
          Better evidence for{" "}
          <span className="bg-[linear-gradient(transparent_62%,var(--color-yellow)_62%)]">
            Sierra Leone&apos;s universities
          </span>
        </h1>
        <p className="max-w-[560px] text-[19px] text-muted">
          We measure what matters in higher education, so students, universities and employers
          can make better choices.
        </p>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="#work" size="lg">
            See what we do
          </ButtonLink>
          <ButtonLink href="#contact" size="lg" variant="outline">
            Contact us
          </ButtonLink>
        </div>
      </div>
      <SurveyCard />
    </Container>
  );
}

function SurveyCard() {
  const { survey } = siteConfig;
  return (
    <Link
      href={routes.survey}
      className="group flex flex-[1_1_320px] flex-col gap-3.5 rounded-2xl bg-yellow p-8 text-navy hover:bg-yellow-strong"
    >
      <span className="self-start rounded bg-navy px-2.5 py-1 text-xs font-bold uppercase tracking-widest text-yellow">
        Open now
      </span>
      <span className="font-serif text-[28px] font-semibold leading-tight">
        {survey.name} {survey.cycle}
      </span>
      <span className="text-base">
        Graduates, employers, universities and families: tell us what happens after campus.
      </span>
      <span className="mt-1.5 flex items-center gap-2 font-bold">
        Take the survey
        <Icon name="arrowRight" size={20} className="transition-transform group-hover:translate-x-1" />
      </span>
    </Link>
  );
}
