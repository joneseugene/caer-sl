import { Container, Icon, SectionHeading } from "@/components/ui";
import { services } from "../data/content";

export function Services() {
  return (
    <section id="work" className="border-y border-line bg-surface">
      <Container className="flex flex-col gap-8 py-18">
        <SectionHeading>What we do</SectionHeading>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-5">
          {services.map((s) => (
            <div key={s.title} className="flex flex-col gap-2.5 rounded-xl border border-line bg-white p-6.5">
              <span className="flex size-11 items-center justify-center rounded-lg bg-yellow-soft text-navy">
                <Icon name={s.icon} />
              </span>
              <h3 className="text-[19px] font-bold">{s.title}</h3>
              <p className="text-base text-muted">{s.body}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
