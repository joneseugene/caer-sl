import { Suspense } from "react";
import { Container, Icon, SectionHeading, Skeleton, type IconName } from "@/components/ui";
import { phoneHref } from "@/features/site-content/sections";
import { getSiteContent } from "@/features/site-content/server/site-content";
import { ContactForm } from "./contact-form";

/** The contact form, with the other ways to reach CAER-SL beside it, at the end of the home page. */
export function ContactSection() {
  return (
    <section id="contact" className="border-t border-line bg-surface">
      <Container className="py-14 md:py-18">
        <Suspense fallback={<ContactSkeleton />}>
          <Contact />
        </Suspense>
      </Container>
    </section>
  );
}

async function Contact() {
  const [page, contact, faq] = await Promise.all([getSiteContent("contactPage"), getSiteContent("contact"), getSiteContent("faq")]);
  const ways: { icon: IconName; label: string; value: string; href?: string }[] = [
    { icon: "mail", label: "Email", value: contact.email, href: `mailto:${contact.email}` },
    { icon: "phone", label: "Phone", value: contact.phone, href: phoneHref(contact.phone) },
    { icon: "pin", label: "Address", value: contact.address },
  ];
  return (
    <div className="grid gap-12 lg:grid-cols-[2fr_3fr]">
      <div className="flex flex-col gap-8">
        <header className="flex flex-col gap-3">
          <SectionHeading className="text-balance">{page.heading}</SectionHeading>
          {page.intro && <p className="whitespace-pre-line text-lg text-muted">{page.intro}</p>}
        </header>
        <ul className="flex flex-col gap-5">
          {ways.map((way) => (
            <li key={way.label} className="flex items-start gap-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-navy text-yellow">
                <Icon name={way.icon} size={20} />
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="text-sm font-semibold text-muted">{way.label}</span>
                {way.href ? (
                  <a href={way.href} className="break-words font-semibold text-blue hover:underline">
                    {way.value}
                  </a>
                ) : (
                  <span className="font-semibold">{way.value}</span>
                )}
              </span>
            </li>
          ))}
        </ul>
        {faq.items.length > 0 && (
          <p className="text-muted">
            A quick question?{" "}
            <a href="#faq" className="font-semibold text-blue hover:underline">
              See the questions people ask
            </a>
          </p>
        )}
      </div>
      <div className="rounded-xl border border-line bg-white p-6 sm:p-8">
        <ContactForm thanks={page.thanks} />
      </div>
    </div>
  );
}

function ContactSkeleton() {
  return (
    <div role="status" className="grid gap-12 lg:grid-cols-[2fr_3fr]">
      <span className="sr-only">Loading…</span>
      <Skeleton className="h-72" />
      <Skeleton className="h-[520px]" />
    </div>
  );
}
