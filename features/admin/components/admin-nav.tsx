"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { adminNav } from "@/config/navigation";
import { Icon } from "@/components/ui";
import { cn } from "@/lib/cn";

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin" className="flex flex-row flex-wrap gap-1 md:flex-col">
      {adminNav.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2.5 text-[15px] font-medium",
              active ? "bg-yellow text-navy" : "text-white/80 hover:bg-white/10 hover:text-white",
            )}
          >
            {item.icon && <Icon name={item.icon} size={20} />}
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
