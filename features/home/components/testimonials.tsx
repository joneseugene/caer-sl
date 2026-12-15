import { Container, DialogCard, Icon, PersonPhoto, SectionHeading } from "@/components/ui";
import { routes } from "@/config/routes";
import { MIN_TESTIMONIALS } from "@/features/site-content/sections";
import { getSiteContent } from "@/features/site-content/server/site-content";
import { listShownTestimonials } from "@/features/testimonials/server/testimonials";

/** The most the home page shows, newest first. */
const SHOWN = 6;

/** What people say. Takes no space until there are enough to show. */
export async function Testimonials() {
  const [testimonials, { heading }] = await Promise.all([listShownTestimonials(), getSiteContent("testimonials")]);
  if (testimonials.length < MIN_TESTIMONIALS) return null;
  return (
    <section id="testimonials" className="border-t border-line bg-surface">
      <Container className="flex flex-col gap-8 py-14 md:py-18">
        <SectionHeading>{heading}</SectionHeading>
        <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.slice(0, SHOWN).map((t) => {
            const photo = t.hasPhoto ? routes.testimonialPhoto(t.id, +t.updatedAt) : null;
            return (
              <li key={t.id}>
                {/* The whole card opens the full quote. */}
                <DialogCard
                  className="h-full"
                  title={t.name}
                  description={t.role}
                  label={`Read ${t.name}'s full testimonial`}
                  full={
                    <figure className="flex flex-col gap-5">
                      <blockquote className="whitespace-pre-line text-[17px] leading-relaxed">{t.quote}</blockquote>
                      <Caption name={t.name} role={t.role} photo={photo} />
                    </figure>
                  }
                >
                  <figure className="flex h-full flex-col gap-5 rounded-xl border border-line bg-white p-6 transition-colors group-hover:border-line-input">
                    <Icon name="quote" size={30} className="text-yellow" />
                    <blockquote className="flex-1">
                      <p className="line-clamp-5 whitespace-pre-line text-[17px] leading-relaxed">{t.quote}</p>
                    </blockquote>
                    <Caption name={t.name} role={t.role} photo={photo} />
                  </figure>
                </DialogCard>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}

function Caption({ name, role, photo }: { name: string; role: string | null; photo: string | null }) {
  return (
    <figcaption className="flex items-center gap-3.5">
      <PersonPhoto name={name} src={photo} className="size-16 text-lg ring-2 ring-surface" />
      <span className="flex min-w-0 flex-col">
        <span className="truncate font-semibold">{name}</span>
        {role && (
          <span className="truncate text-sm text-muted" title={role}>
            {role}
          </span>
        )}
      </span>
    </figcaption>
  );
}
