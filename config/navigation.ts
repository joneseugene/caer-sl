import { routes } from "./routes";

export type NavItem = {
  label: string;
  href: string;
  /** Icon name from components/ui/icon.tsx (admin nav only). */
  icon?: "dashboard" | "inbox";
};

/** Public site header. Hash links point at sections of the home page. */
export const publicNav: NavItem[] = [
  { label: "What we do", href: `${routes.home}#work` },
  { label: "The ranking", href: `${routes.home}#ranking` },
  { label: "Contact", href: "#contact" },
];

/** Admin sidebar. Add a feature's page here to put it in the menu. */
export const adminNav: NavItem[] = [
  { label: "Dashboard", href: routes.admin.dashboard, icon: "dashboard" },
  { label: "Responses", href: routes.admin.responses, icon: "inbox" },
];
