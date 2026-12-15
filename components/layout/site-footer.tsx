import Link from "next/link";
import { Suspense } from "react";
import { siteConfig } from "@/config/site";
import { routes } from "@/config/routes";
import { Container } from "@/components/ui";
import { LegalLinks } from "@/features/legal/legal-links";
import { phoneHref } from "@/features/site-content/sections";
import { getSiteContent } from "@/features/site-content/server/site-content";
import { PoweredBy } from "./powered-by";

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-navy-deep text-[15px] text-white/75">
      <Container className="flex flex-wrap items-center gap-x-10 gap-y-3 py-10">
        <span className="font-bold text-white">{siteConfig.name}</span>
        <Suspense>
          <ContactDetails />
        </Suspense>
        <Link href={routes.auth.login} className="text-white/60 hover:text-white sm:ml-auto">
          Admin sign in
        </Link>
      </Container>
      <div className="border-t border-white/10">
        <Container className="flex flex-wrap justify-between gap-x-6 gap-y-1 py-4 text-sm">
          <p>{siteConfig.fullName}</p>
          <div className="flex flex-wrap gap-x-6 gap-y-1">
            <Suspense>
              <LegalLinks className="hover:text-white hover:underline" />
            </Suspense>
            <PoweredBy linkClassName="text-yellow" />
          </div>
        </Container>
      </div>
    </footer>
  );
}

async function ContactDetails() {
  const contact = await getSiteContent("contact");
  return (
    <>
      <span>{contact.address}</span>
      <a href={`mailto:${contact.email}`} className="text-yellow hover:underline">
        {contact.email}
      </a>
      <a href={phoneHref(contact.phone)} className="text-yellow hover:underline">
        {contact.phone}
      </a>
    </>
  );
}
