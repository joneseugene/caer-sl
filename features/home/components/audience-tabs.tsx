import { routes } from "@/config/routes";
import { siteHref } from "@/features/site-content/links";
import { getSiteContent } from "@/features/site-content/server/site-content";
import { AudienceTabsView } from "./audience-tabs-view";

/** Where the survey page's start form is, for buttons that would link to the page they're on. */
export const SURVEY_START_ID = "start";

/**
 * "What's in it for you?", at the top of the survey page. A button to the survey
 * goes down to its form, one to the ranking down to it, and "#events" means the home page's part.
 */
function onSurveyPage(saved: string) {
  const href = siteHref(saved);
  if (href === routes.survey) return `#${SURVEY_START_ID}`;
  if (href.startsWith(`${routes.survey}#`)) return href.slice(routes.survey.length);
  if (href.startsWith("#")) return `${routes.home}${href}`;
  return href;
}

export async function AudienceTabs() {
  const content = await getSiteContent("audiences");
  const items = content.items.map((item) => ({ ...item, actionHref: onSurveyPage(item.actionHref) }));
  return <AudienceTabsView content={{ ...content, items }} />;
}
