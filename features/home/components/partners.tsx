import { Suspense } from "react";
import { Container, SectionHeading } from "@/components/ui";
import { PartnerLogo } from "@/features/partners/partner-logo";
import { listShownPartners } from "@/features/partners/server/partners";
import { getSiteContent } from "@/features/site-content/server/site-content";
import { cn } from "@/lib/cn";

/** Takes no space while there are no partners to show. */
export function Partners() {
  return (
    <Suspense fallback={null}>
      <PartnerList />
    </Suspense>
  );
}

const tile = "flex h-full flex-col items-center justify-between gap-4 rounded-xl border border-line bg-white p-5 text-center";

async function PartnerList() {
  const [partners, { heading }] = await Promise.all([listShownPartners(), getSiteContent("partners")]);
  if (!partners.length) return null;
  return (
    <section id="partners" className="border-t border-line">
      <Container className="flex flex-col gap-8 py-18">
        <SectionHeading>{heading}</SectionHeading>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {partners.map((p) => {
            const content = (
              <>
                <PartnerLogo partner={p} className="h-20 w-full" />
                <span className="max-w-full break-words text-[15px] font-semibold leading-snug">{p.name}</span>
              </>
            );
            return (
              <li key={p.id} className="min-w-0">
                {p.url ? (
                  <a href={p.url} target="_blank" rel="noopener noreferrer" className={cn(tile, "hover:border-line-input")}>
                    {content}
                  </a>
                ) : (
                  <div className={tile}>{content}</div>
                )}
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
