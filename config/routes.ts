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
    responses: "/admin/responses",
    response: (id: string) => `/admin/responses/${id}`,
    responsesFor: (section?: string) => (section ? `/admin/responses?section=${section}` : "/admin/responses"),
    exportCsv: (section: string) => `/admin/responses/export?section=${section}`,
  },
} as const;

/** Where a signed-in admin lands after logging in. */
export const DEFAULT_ADMIN_REDIRECT = routes.admin.dashboard;
