import Link from "next/link";
import { publicNav } from "@/config/navigation";
import { routes } from "@/config/routes";
import { ButtonLink, Container, Dropdown, Icon, Logo } from "@/components/ui";

/** Stays at the top as people scroll. The links sit in the bar on large screens and in a menu on small ones. */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
      <Container className="flex items-center justify-between gap-3 py-3.5">
        <Logo />
        <div className="flex items-center gap-1 sm:gap-2 lg:gap-6">
          <nav aria-label="Main" className="hidden items-center gap-6 text-[15px] font-medium lg:flex">
            {publicNav.map((item) => (
              <Link key={item.href} href={item.href} className="py-2.5 text-navy hover:text-blue">
                {item.label}
              </Link>
            ))}
          </nav>
          <ButtonLink href={routes.survey} variant="accent" className="whitespace-nowrap max-sm:px-3">
            Take the survey
          </ButtonLink>
          <div className="-mr-2.5 lg:hidden">
            <Dropdown
              label="Menu"
              trigger={<Icon name="menu" />}
              triggerClassName="flex size-11 items-center justify-center rounded-md hover:bg-surface"
            >
              <nav aria-label="Main" className="flex flex-col p-2 text-base font-medium">
                {publicNav.map((item) => (
                  <Link key={item.href} href={item.href} className="rounded-md px-3 py-3 hover:bg-surface">
                    {item.label}
                  </Link>
                ))}
              </nav>
            </Dropdown>
          </div>
        </div>
      </Container>
    </header>
  );
}
