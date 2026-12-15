/**
 * Every URL in the app lives here, so links never drift from the routes.
 */
export const routes = {
  home: "/",
  survey: "/survey",
  /** One survey's start page, for when several are open. */
  surveyStartOf: (survey: string) => `/survey?survey=${survey}`,
  surveySection: (slug: string) => `/survey/${slug}`,
  surveyThankYou: (slug: string) => `/survey/${slug}/thank-you`,
  surveyStart: (slug?: string) => (slug ? `/survey?section=${slug}` : "/survey"),
  /** `version` changes with the picture, so browsers can keep it for good. */
  partnerLogo: (id: string, version: number) => `/partners/${id}/logo?v=${version}`,
  events: "/events",
  event: (slug: string) => `/events/${slug}`,
  /** Like partnerLogo, the link changes with the picture. */
  eventImage: (id: string, version: number) => `/event-images/${id}?v=${version}`,
  /** Parts of the home page. */
  team: "/#team",
  contact: "/#contact",
  /** Like partnerLogo, the link changes with the photo. */
  teamPhoto: (id: string, version: number) => `/photos/team/${id}?v=${version}`,
  testimonialPhoto: (id: string, version: number) => `/photos/testimonials/${id}?v=${version}`,
  /** Keys are the kinds of document in features/legal. */
  legal: { terms: "/terms", privacy: "/privacy" },
  auth: {
    login: "/login",
    forgotPassword: "/forgot-password",
    resetPassword: "/reset-password",
  },
  admin: {
    dashboard: "/admin",
    analytics: "/admin/analytics",
    responses: "/admin/responses",
    response: (id: string) => `/admin/responses/${id}`,
    exportCsv: "/admin/responses/export",
    surveys: "/admin/surveys",
    users: "/admin/users",
    universities: "/admin/universities",
    partners: "/admin/partners",
    website: "/admin/website",
    websiteSection: (key: string) => `/admin/website/${key}`,
    events: "/admin/events",
    newEvent: "/admin/events/new",
    event: (id: string) => `/admin/events/${id}`,
    team: "/admin/team",
    testimonials: "/admin/testimonials",
    messages: "/admin/messages",
    legal: "/admin/legal",
    legalDocument: (kind: string) => `/admin/legal/${kind}`,
    legalVersion: (kind: string, version: number) => `/admin/legal/${kind}/${version}`,
    questionnaire: "/admin/questionnaire",
    section: (slug: string) => `/admin/questionnaire/${slug}`,
    sectionPreview: (slug: string) => `/admin/questionnaire/${slug}/preview`,
    question: (slug: string, key: string) => `/admin/questionnaire/${slug}/questions/${key}`,
    newQuestion: (slug: string, start: { part: string } | { copy: string }) =>
      `/admin/questionnaire/${slug}/questions?${new URLSearchParams(start)}`,
  },
} as const;

/** Where a signed-in admin lands after logging in. */
export const DEFAULT_ADMIN_REDIRECT = routes.admin.dashboard;
