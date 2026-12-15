import { Suspense } from "react";
import { Skeleton } from "@/components/ui";
import { ContactSection } from "@/features/contact/contact-section";
import { Faq, Hero, Partners, PastEvents, Services, SurveyBanner, Testimonials } from "@/features/home";
import { TeamSection } from "@/features/team/team-section";

/**
 * Admins edit the wording, which is cached until they change it, so it is
 * usually ready at once. The fallback only shows if the database is slow.
 */
export default function HomePage() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <Hero />
      <Services />
      <PastEvents />
      <Testimonials />
      <TeamSection />
      <Partners />
      <SurveyBanner />
      <Faq />
      <ContactSection />
    </Suspense>
  );
}

function HomeSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Loading…</span>
      <div className="h-[460px] bg-navy md:h-[560px]" />
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-5 py-14">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-80" />
      </div>
    </div>
  );
}
