import { Container, Icon, PersonPhoto, SectionHeading } from "@/components/ui";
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
          {testimonials.slice(0, SHOWN).map((t) => (
            <li key={t.id}>
              <figure className="flex h-full flex-col gap-5 rounded-xl border border-line bg-white p-6">
                <Icon name="quote" size={30} className="text-yellow" />
                <blockquote className="flex-1 whitespace-pre-line text-[17px] leading-relaxed">{t.quote}</blockquote>
                <figcaption className="flex items-center gap-3">
                  <PersonPhoto
                    name={t.name}
                    src={t.hasPhoto ? routes.testimonialPhoto(t.id, +t.updatedAt) : null}
                    className="size-12 text-sm"
                  />
                  <span className="flex min-w-0 flex-col">
                    <span className="font-semibold">{t.name}</span>
                    {t.role && <span className="text-sm text-muted">{t.role}</span>}
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
