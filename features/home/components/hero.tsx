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
    <Container className="grid items-center gap-10 py-12 md:py-18 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-14">
      <div className="flex min-w-0 flex-col gap-5">
        <p className="text-sm font-semibold text-muted">{siteConfig.fullName}</p>
        <h1 className="text-balance font-serif text-[clamp(36px,5.2vw,60px)] font-semibold leading-[1.08]">
          Find out which universities{" "}
          <span className="box-decoration-clone bg-[linear-gradient(transparent_62%,var(--color-yellow)_62%)]">deliver for you</span>
        </h1>
        <p className="max-w-[520px] text-[clamp(17px,2vw,19px)] text-muted">
          We&apos;re building Sierra Leone&apos;s own university ranking: fair, open and based on facts.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="#for-you" size="lg">
            What&apos;s in it for you
          </ButtonLink>
          <ButtonLink href="#ranking" size="lg" variant="outline">
            How we rank
          </ButtonLink>
        </div>
      </div>
      <Suspense fallback={<SurveyCardLink />}>
        <SurveyCard />
      </Suspense>
    </Container>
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
      className="group flex min-w-0 flex-col overflow-hidden sm:max-lg:flex-row rounded-2xl bg-yellow text-navy transition-colors hover:bg-yellow-strong focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue"
    >
      <HeroArt className="h-40 w-full sm:max-lg:h-auto sm:max-lg:w-2/5" />
      <span className="flex min-h-52 min-w-0 flex-col gap-3 p-6 sm:p-7 sm:max-lg:min-h-60 sm:max-lg:flex-1">
        {tag && <span className="self-start rounded bg-navy px-2.5 py-1 text-xs font-bold text-yellow">{tag}</span>}
        <span className="font-serif text-[clamp(24px,3vw,28px)] font-semibold leading-tight">{title}</span>
        {text && <span className="text-base">{text}</span>}
        {note && <span className="text-sm font-semibold">{note}</span>}
        <span className="mt-auto flex items-center gap-2 pt-1.5 font-bold">
          {action}
          <Icon name="arrowRight" size={20} className="transition-transform group-hover:translate-x-1" />
        </span>
      </span>
    </Link>
  );
}
