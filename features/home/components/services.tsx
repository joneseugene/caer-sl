import { Container, Icon, SectionHeading } from "@/components/ui";
import { services } from "../data/content";

export function Services() {
  return (
    <section id="work">
      <Container className="flex flex-col gap-8 py-14 md:gap-10 md:py-18">
        <SectionHeading>What we do</SectionHeading>
        <ul className="grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s) => (
            <li key={s.title} className="flex gap-4 sm:flex-col">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-yellow-soft">
                <Icon name={s.icon} />
              </span>
              <div className="flex flex-col gap-1">
                <h3 className="text-[19px] font-bold leading-snug">{s.title}</h3>
                <p className="text-base text-muted">{s.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
