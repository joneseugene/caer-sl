import Link from "next/link";
import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
import { siteConfig } from "@/config/site";
import { routes } from "@/config/routes";
import { ButtonLink, Container, Icon } from "@/components/ui";
import { describeSchedule, nextSurvey, surveyStatus, surveyTitle, type SurveyInfo } from "@/features/survey/questionnaire/schedule";
import { listSurveys } from "@/features/survey/server/survey";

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
      className="group flex min-h-64 flex-[1_1_320px] flex-col gap-3.5 rounded-2xl bg-yellow p-8 text-navy hover:bg-yellow-strong"
    >
      {tag && <span className="self-start rounded bg-navy px-2.5 py-1 text-xs font-bold text-yellow">{tag}</span>}
      <span className="font-serif text-[28px] font-semibold leading-tight">{title}</span>
      {text && <span className="text-base">{text}</span>}
      {note && <span className="text-sm font-semibold">{note}</span>}
      <span className="mt-auto flex items-center gap-2 pt-1.5 font-bold">
        {action}
        <Icon name="arrowRight" size={20} className="transition-transform group-hover:translate-x-1" />
      </span>
    </Link>
  );
}
