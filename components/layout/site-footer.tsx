import Link from "next/link";
import { siteConfig } from "@/config/site";
import { routes } from "@/config/routes";
import { Container } from "@/components/ui";

export function SiteFooter() {
  const { contact } = siteConfig;
  return (
    <footer id="contact" className="mt-auto bg-navy-deep text-[15px] text-white/75">
      <Container className="flex flex-wrap items-center gap-x-10 gap-y-3 py-10">
        <span className="font-bold text-white">{siteConfig.name}</span>
        <span>{contact.address}</span>
        <a href={`mailto:${contact.email}`} className="text-yellow hover:underline">
          {contact.email}
        </a>
        <a href={contact.phoneHref} className="text-yellow hover:underline">
          {contact.phone}
        </a>
        <Link href={routes.auth.login} className="text-white/60 hover:text-white sm:ml-auto">
          Admin sign in
        </Link>
      </Container>
    </footer>
  );
}
