import { routes } from "@/config/routes";

/** Parts that moved from the home page to the bottom of the survey page. */
const onSurveyPage = new Set(["ranking", "how"]);

/**
 * Where a button saved in Website content really goes. Links saved as "#ranking"
 * or "/#ranking" before the ranking moved still land on it.
 */
export function siteHref(href: string) {
  const anchor = /^\/?#(.+)$/.exec(href)?.[1];
  return anchor && onSurveyPage.has(anchor) ? `${routes.survey}#${anchor}` : href;
}
