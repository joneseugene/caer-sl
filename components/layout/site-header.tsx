import Link from "next/link";
import { publicNav } from "@/config/navigation";
import { routes } from "@/config/routes";
import { ButtonLink, Container, Logo } from "@/components/ui";

export function SiteHeader() {
  return (
    <header className="border-b border-line bg-white">
      <Container className="flex flex-wrap items-center justify-between gap-3 py-3.5">
        <Logo />
        <nav aria-label="Main" className="flex flex-wrap items-center gap-x-6 gap-y-1 text-[15px] font-medium">
          {publicNav.map((item) => (
            <Link key={item.href} href={item.href} className="py-2.5 text-navy hover:text-brand-green">
              {item.label}
            </Link>
          ))}
          <ButtonLink href={routes.survey} variant="accent">
            Take the survey
          </ButtonLink>
        </nav>
      </Container>
    </header>
  );
}
