/** Remembers the collapsed sidebar, so the server can draw it right first time. */
export const SIDEBAR_COOKIE = "caer_admin_sidebar";

/** Width and side padding shared by the top bar and the page content, so their edges line up. */
export const shellWidth = "mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8";

/** Remembers which survey the admin area is showing. Checked against the person's access on every request. */
export const SURVEY_COOKIE = "caer_admin_survey";
