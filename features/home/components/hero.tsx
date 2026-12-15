import { connection } from "next/server";
import { Suspense } from "react";
import { routes } from "@/config/routes";
import { ButtonLink, Container } from "@/components/ui";
import { getSiteContent } from "@/features/site-content/server/site-content";
import { describeSchedule, nextSurvey, surveyStatus, surveyTitle, type SurveyInfo } from "@/features/survey/questionnaire/schedule";
import { listSurveys } from "@/features/survey/server/survey";

export async function Hero() {
  const { eyebrow, headline, highlight, intro } = await getSiteContent("hero");
  // The highlighted words are checked to be in the headline when saved.
  const at = highlight ? headline.indexOf(highlight) : -1;
  return (
    <section className="bg-navy text-white">
      <Container className="flex flex-col items-center gap-6 py-16 text-center md:py-24 lg:py-28">
        {eyebrow && <p className="text-balance text-sm font-semibold text-white/75">{eyebrow}</p>}
        <h1 className="max-w-[1000px] text-balance font-serif text-[clamp(38px,6vw,68px)] font-semibold leading-[1.06]">
          {at < 0 ? (
            headline
          ) : (
            <>
              {headline.slice(0, at)}
              <span className="text-yellow">{highlight}</span>
              {headline.slice(at + highlight.length)}
            </>
          )}
        </h1>
        <p className="max-w-[680px] text-balance text-[clamp(17px,2vw,20px)] leading-relaxed text-white/85">{intro}</p>
        <div className="mt-2 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <ButtonLink href={routes.survey} variant="accent" size="lg" className="focus-visible:outline-white">
            Take the survey
          </ButtonLink>
          <ButtonLink href="#work" variant="inverse" size="lg">
            What we do
          </ButtonLink>
        </div>
        {/* Holds its line while loading, so the page doesn't jump. */}
        <p className="min-h-6 text-balance text-[15px] text-white/75">
          <Suspense>
            <SurveyStatus />
          </Suspense>
        </p>
      </Container>
    </section>
  );
}

/** Says whether a survey is open right now. */
async function SurveyStatus() {
  await connection();
  let surveys: SurveyInfo[];
  try {
    surveys = await listSurveys();
  } catch (error) {
    // The hero still works when the database doesn't.
    console.error(error);
    return null;
  }
  const now = new Date();
  const open = surveys.filter((s) => surveyStatus(s, now) === "open");
  if (open.length > 1) return `${open.length} surveys are open now`;
  if (open.length === 1) {
    const [survey] = open;
    return `Open now: ${surveyTitle(survey)}${survey.endsAt ? `. ${describeSchedule(survey, "open")}` : ""}`;
  }
  const next = nextSurvey(surveys, now);
  return next ? `Coming soon: ${surveyTitle(next)}. ${describeSchedule(next, "scheduled")}` : "No survey is open right now";
}
