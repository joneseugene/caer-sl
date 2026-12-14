import { Card, EmptyState } from "@/components/ui";
import { describeSchedule, surveyStatus, surveyTitle, type SurveyInfo } from "../questionnaire/schedule";

/** Shown instead of a survey that isn't taking answers. Without one, nothing is planned. */
export function SurveyClosed({ survey }: { survey?: SurveyInfo }) {
  const status = survey && surveyStatus(survey, new Date());
  return (
    <Card padding="none">
      {survey && status === "scheduled" ? (
        <EmptyState icon="calendar" title={`${surveyTitle(survey)} isn't open yet`}>
          {describeSchedule(survey, status)}.
        </EmptyState>
      ) : survey && status === "ended" ? (
        <EmptyState icon="calendar" title={`${surveyTitle(survey)} has closed`}>
          {describeSchedule(survey, status)}. Thank you to everyone who took part.
        </EmptyState>
      ) : (
        <EmptyState icon="clipboard" title="No survey is open right now">
          Please check back soon.
        </EmptyState>
      )}
    </Card>
  );
}
