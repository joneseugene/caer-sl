/**
 * Every URL in the app lives here, so links never drift from the routes.
 */
export const routes = {
  home: "/",
  survey: "/survey",
  surveySection: (slug: string) => `/survey/${slug}`,
  auth: {
    login: "/login",
    forgotPassword: "/forgot-password",
    resetPassword: "/reset-password",
  },
  admin: {
    dashboard: "/admin",
    responses: "/admin/responses",
  },
} as const;

/** Where a signed-in admin lands after logging in. */
export const DEFAULT_ADMIN_REDIRECT = routes.admin.dashboard;
