import { siteConfig } from "@/config/site";
import { routes } from "@/config/routes";
import { ButtonLink, Card, Icon } from "@/components/ui";
import { getResponseStats } from "../server/queries";
import { AdminPageHeader } from "./page-header";

export async function Dashboard() {
  const { rows, total } = await getResponseStats();
  return (
    <>
      <AdminPageHeader
        title="Dashboard"
        description={`${siteConfig.survey.name} ${siteConfig.survey.cycle}`}
        actions={
          <ButtonLink href={routes.survey} variant="outline" target="_blank">
            Open public survey
          </ButtonLink>
        }
      />
      <Card className="mb-6 flex items-baseline gap-3 bg-yellow-soft">
        <span className="font-serif text-5xl font-semibold">{total}</span>
        <span className="text-muted">responses so far</span>
      </Card>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-4">
        {rows.map((r) => (
          <Card key={r.slug} className="flex items-center gap-4 p-5">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-surface text-brand-green">
              <Icon name={r.icon} />
            </span>
            <div className="min-w-0">
              <p className="text-[13px] font-semibold uppercase tracking-wide text-muted">Section {r.letter}</p>
              <p className="font-semibold leading-snug">{r.title}</p>
            </div>
            <span className="ml-auto text-2xl font-bold">{r.count}</span>
          </Card>
        ))}
      </div>
    </>
  );
}
