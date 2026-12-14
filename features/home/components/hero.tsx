import Link from "next/link";
import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
import { siteConfig } from "@/config/site";
import { routes } from "@/config/routes";
import { ButtonLink, Container, Icon } from "@/components/ui";
import { describeSchedule, nextSurvey, surveyStatus, surveyTitle, type SurveyInfo } from "@/features/survey/questionnaire/schedule";
import { listSurveys } from "@/features/survey/server/survey";
import { HeroArt } from "./audience-art";

export function Hero() {
  return (
    <section className="bg-navy text-white">
      <Container className="grid items-center gap-10 py-12 md:py-16 lg:grid-cols-[minmax(0,11fr)_minmax(0,9fr)] lg:gap-14 lg:py-20">
        <div className="flex min-w-0 flex-col gap-6">
          <p className="text-sm font-semibold text-white/75">{siteConfig.fullName}</p>
          <h1 className="text-balance font-serif text-[clamp(38px,5.4vw,64px)] font-semibold leading-[1.06]">
            Know your university <span className="text-yellow">before you choose it</span>
          </h1>
          <p className="max-w-[540px] text-[clamp(17px,2vw,20px)] leading-relaxed text-white/85">
            We&apos;re building Sierra Leone&apos;s own university ranking. It will show you where teaching is strong, where students finish and where
            graduates find work.
          </p>
          <div className="flex flex-col gap-x-7 gap-y-3 sm:flex-row sm:items-center">
            <ButtonLink href="#for-you" variant="accent" size="lg" className="focus-visible:outline-white">
              See what you&apos;ll get
            </ButtonLink>
            <Link
              href="#ranking"
              className="group inline-flex h-13 items-center justify-center gap-2 rounded-md font-semibold hover:text-yellow focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              How we rank
              <Icon name="arrowRight" size={18} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
        <Suspense fallback={<SurveyCardLink />}>
          <SurveyCard />
        </Suspense>
      </Container>
    </section>
  );
}

/** What the card says depends on which surveys are open right now. */
async function SurveyCard() {
  await connection();
  let surveys: SurveyInfo[];
  try {
    surveys = await listSurveys();
  } catch (error) {
    // The home page still works when the database doesn't.
    console.error(error);
    return <SurveyCardLink />;
  }
  const now = new Date();
  const open = surveys.filter((s) => surveyStatus(s, now) === "open");
  if (open.length === 1) {
    const [survey] = open;
    return <SurveyCardLink tag="Open now" title={surveyTitle(survey)} text={survey.intro} note={survey.endsAt && describeSchedule(survey, "open")} />;
  }
  if (open.length > 1) {
    return <SurveyCardLink tag="Open now" title={`${open.length} surveys are open`} text={open.map(surveyTitle).join(", ")} />;
  }
  const next = nextSurvey(surveys, now);
  return next ? (
    <SurveyCardLink tag="Coming soon" title={surveyTitle(next)} text={describeSchedule(next, "scheduled")} action="See when it opens" />
  ) : (
    <SurveyCardLink tag="Closed" title="No survey is open right now" text="Thank you to everyone who took part." action="Surveys" />
  );
}

type SurveyCardLinkProps = { tag?: string; title?: string; text?: string; note?: ReactNode; action?: string };

function SurveyCardLink({ tag, title = "Our surveys", text, note, action = "Take the survey" }: SurveyCardLinkProps) {
  return (
    <Link
      href={routes.survey}
      className="group flex min-w-0 flex-col overflow-hidden sm:max-lg:flex-row rounded-2xl bg-white text-navy focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-yellow"
    >
      {/* Beside the text the card can be taller than the drawing, so the sky fills the rest. */}
      <span className="flex items-end bg-blue-soft sm:max-lg:w-1/2">
        <HeroArt className="aspect-16/9 w-full" />
      </span>
      <span className="flex min-h-52 min-w-0 flex-col gap-2.5 p-6 sm:max-lg:min-h-64 sm:max-lg:flex-1">
        {tag && <span className="self-start rounded bg-yellow px-2.5 py-1 text-xs font-bold">{tag}</span>}
        <span className="font-serif text-[clamp(24px,3vw,28px)] font-semibold leading-tight">{title}</span>
        {text && <span className="line-clamp-3 text-muted">{text}</span>}
        {note && <span className="text-sm font-semibold">{note}</span>}
        <span className="mt-auto flex items-center gap-2 pt-1.5 font-bold group-hover:text-blue">
          {action}
          <Icon name="arrowRight" size={20} className="transition-transform group-hover:translate-x-1" />
        </span>
      </span>
    </Link>
  );
}
