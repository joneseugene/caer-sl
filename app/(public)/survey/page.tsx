import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { Container } from "@/components/ui";
import { StartSurveyForm } from "@/features/survey";

export const metadata: Metadata = { title: siteConfig.survey.name };

export default function SurveyPage() {
  const { survey } = siteConfig;
  return (
    <Container className="flex max-w-[1080px] flex-col gap-12 pb-18 pt-14">
      <header className="flex max-w-[720px] flex-col gap-3.5">
        <p className="text-[13px] font-semibold uppercase tracking-[0.1em] text-brand-green">
          {survey.name} · {survey.cycle}
        </p>
        <h1 className="font-serif text-[clamp(34px,4.4vw,48px)] font-semibold leading-[1.12]">
          Your experience shapes how Sierra Leone&apos;s universities are ranked
        </h1>
        <p className="text-lg text-muted">
          Tell us what happens to graduates after campus. It takes about {survey.minutes} minutes.
        </p>
      </header>
      <StartSurveyForm />
    </Container>
  );
}
