"use client";

import { usePathname } from "next/navigation";
import { adminNav } from "@/config/navigation";
import { routes } from "@/config/routes";

/** The menu item for the current page, and its group. Pages under an item count as that item. */
export function useActiveNavItem() {
  const pathname = usePathname();
  for (const group of adminNav) {
    const item = group.items.find(({ href }) =>
      href === routes.admin.dashboard ? pathname === href : pathname === href || pathname.startsWith(`${href}/`),
    );
    if (item) return { group, item };
  }
}
