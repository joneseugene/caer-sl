/**
 * Every URL in the app lives here, so links never drift from the routes.
 */
export const routes = {
  home: "/",
  survey: "/survey",
  surveySection: (slug: string) => `/survey/${slug}`,
  surveyThankYou: (slug: string) => `/survey/${slug}/thank-you`,
  surveyStart: (slug?: string) => (slug ? `/survey?section=${slug}` : "/survey"),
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
