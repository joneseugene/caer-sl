import type { IconName } from "@/components/ui";
import { routes } from "./routes";

export type NavItem = {
  label: string;
  href: string;
};

export type AdminNavGroup = { label: string; items: (NavItem & { icon: IconName })[]; /** Hidden from reviewers. */ adminOnly?: boolean };

/** Public site header. Hash links point at sections of the home page. */
export const publicNav: NavItem[] = [
  { label: "What we do", href: `${routes.home}#work` },
  { label: "Events", href: `${routes.home}#events` },
  { label: "Team", href: routes.team },
  { label: "Contact", href: routes.contact },
];

/** Admin sidebar. Add a feature's page here to put it in the menu. */
export const adminNav: AdminNavGroup[] = [
  {
    label: "Overview",
    items: [
      { label: "Dashboard", href: routes.admin.dashboard, icon: "dashboard" },
      { label: "Analytics", href: routes.admin.analytics, icon: "chart" },
      { label: "Responses", href: routes.admin.responses, icon: "inbox" },
    ],
  },
  {
    label: "Manage",
    adminOnly: true,
    items: [
      { label: "Questionnaire", href: routes.admin.questionnaire, icon: "list" },
      { label: "Surveys", href: routes.admin.surveys, icon: "clipboard" },
      { label: "Universities", href: routes.admin.universities, icon: "university" },
      { label: "Users", href: routes.admin.users, icon: "family" },
    ],
  },
  {
    label: "Website",
    adminOnly: true,
    items: [
      { label: "Website content", href: routes.admin.website, icon: "edit" },
      { label: "Messages", href: routes.admin.messages, icon: "mail" },
      { label: "Past events", href: routes.admin.events, icon: "calendar" },
      { label: "Team", href: routes.admin.team, icon: "family" },
      { label: "Testimonials", href: routes.admin.testimonials, icon: "quote" },
      { label: "Partners", href: routes.admin.partners, icon: "briefcase" },
      { label: "Terms & privacy", href: routes.admin.legal, icon: "shield" },
    ],
  },
];
