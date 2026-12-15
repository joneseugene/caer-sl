import Link from "next/link";
import { Container, Icon, SectionHeading } from "@/components/ui";
import { routes } from "@/config/routes";
import { getSiteContent } from "@/features/site-content/server/site-content";

/** Questions and answers that open one at a time. Takes no space with no questions. */
export async function Faq() {
  const { heading, intro, items } = await getSiteContent("faq");
  if (!items.length) return null;
  return (
    <section id="faq" className="border-t border-line">
      <Container className="grid gap-8 py-14 md:py-18 lg:grid-cols-[1fr_2fr] lg:gap-12">
        <div className="flex flex-col gap-3">
          <SectionHeading>{heading}</SectionHeading>
          {intro && (
            <p className="text-muted">
              {intro}{" "}
              <Link href={routes.contact} className="font-semibold text-blue hover:underline">
                Contact us
              </Link>
            </p>
          )}
        </div>
        <div className="divide-y divide-line border-y border-line">
          {items.map((item, i) => (
            <details key={i} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-[17px] font-semibold hover:text-blue [&::-webkit-details-marker]:hidden">
                {item.question}
                <Icon name="chevronDown" size={20} className="shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <p className="whitespace-pre-line pb-5 text-muted">{item.answer}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
