import Link from "next/link";
import { notFound } from "next/navigation";
import { rowLinkClass } from "@/components/data-table";
import { Badge, ButtonLink, Card, Icon, RequiredMark } from "@/components/ui";
import { routes } from "@/config/routes";
import { allQuestions, type Question, type SurveyPart, type SurveySection } from "@/features/survey/questionnaire";
import { describeCondition } from "@/features/survey/questionnaire/conditions";
import { dependentsOf } from "@/features/survey/questionnaire/rules";
import { cn } from "@/lib/cn";
import { PageHeader } from "../shared/page-header";
import { PartActions, PartDialog } from "./part-actions";
import { QuestionActions } from "./question-actions";
import { questionTypeInfo } from "./question-types";
import { SectionActions } from "./section-actions";
import { SectionDialog } from "./section-dialog";
import { getSectionForEditing } from "./server/queries";

/** One section: its parts and questions, in the order respondents see them. */
export async function SectionBuilderPage({ params }: { params: Promise<{ section: string }> }) {
  const found = await getSectionForEditing((await params).section);
  if (!found) notFound();
  const { section, answers, responses } = found;
  const { parts, ...info } = section;
  const active = allQuestions(section).filter((q) => q.active).length;

  return (
    <>
      <BackLink href={routes.admin.questionnaire}>Questionnaire</BackLink>
      <PageHeader
        title={`${section.letter}. ${section.title}`}
        description={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <StatusBadge active={section.active} />
            {active} active {active === 1 ? "question" : "questions"} · {responses.toLocaleString("en-GB")}{" "}
            {responses === 1 ? "response" : "responses"}
          </span>
        }
        actions={
          <>
            <ButtonLink href={routes.admin.sectionPreview(section.slug)} variant="outline" size="sm" className="bg-white">
              <Icon name="eye" size={18} /> Preview
            </ButtonLink>
            <SectionDialog section={info} />
            <SectionActions section={info} responses={responses} />
          </>
        }
      />
      <div className="flex flex-col gap-4">
        {parts.map((part, i) => (
          <Card key={part.id} padding="none">
            <div className="flex items-center justify-between gap-3 border-b border-line py-2.5 pl-5 pr-3">
              <h2 className="text-base font-semibold">
                Part {i + 1}: {part.title}
              </h2>
              <PartActions
                slug={section.slug}
                part={{ id: part.id, title: part.title }}
                isFirst={i === 0}
                isLast={i === parts.length - 1}
                isEmpty={part.questions.length === 0}
              />
            </div>
            {part.questions.length === 0 && <p className="px-5 py-6 text-[15px] text-muted">No questions in this part yet.</p>}
            <ul className="divide-y divide-line">
              {part.questions.map((q, index) => (
                <QuestionItem
                  key={q.id}
                  section={section}
                  question={q}
                  answers={answers[q.id] ?? 0}
                  isFirst={index === 0}
                  isLast={isLastGroup(section, part, index)}
                />
              ))}
            </ul>
            <div className="border-t border-line p-3">
              <ButtonLink href={routes.admin.newQuestion(section.slug, { part: part.id })} variant="ghost" size="sm" className="text-blue">
                <Icon name="plus" size={18} /> Add question
              </ButtonLink>
            </div>
          </Card>
        ))}
        <PartDialog slug={section.slug} />
      </div>
    </>
  );
}

/** True when only this question's own follow-ups come after it. They move with it. */
function isLastGroup(section: SurveySection, part: SurveyPart, index: number) {
  const own = dependentsOf(section, part.questions[index].id);
  return part.questions.slice(index + 1).every((q) => own.includes(q));
}

type QuestionItemProps = { section: SurveySection; question: Question; answers: number; isFirst: boolean; isLast: boolean };

function QuestionItem({ section, question: q, answers, isFirst, isLast }: QuestionItemProps) {
  const questions = allQuestions(section);
  const parent = q.showIf && questions.find((p) => p.id === q.showIf!.question);
  const known = q.unlessAnswered && questions.find((p) => p.id === q.unlessAnswered);
  const followUps = dependentsOf(section, q.id);
  return (
    <li
      className={cn(
        "relative flex flex-col gap-x-4 gap-y-1 py-3 pl-5 pr-3 hover:bg-surface/70 xl:flex-row xl:items-center",
        parent && "pl-9 sm:pl-12",
      )}
    >
      {parent && <Icon name="branch" size={18} className="absolute left-4 top-3.5 text-muted sm:left-6" />}
      <div className={cn("min-w-0 flex-1", !q.active && "opacity-60")}>
        <div className="flex gap-3">
          <span className="w-8 shrink-0 font-semibold text-muted">{q.number}</span>
          <Link href={routes.admin.question(section.slug, q.id)} className={cn(rowLinkClass, "text-[15px] leading-snug")}>
            {q.label}
            {q.required && <RequiredMark spoken />}
          </Link>
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 pl-11 text-[13px] text-muted">
          <Badge>{questionTypeInfo[q.type].name}</Badge>
          {!q.active && <Badge tone="yellow">Inactive</Badge>}
          {parent && (
            <span>
              Shown when <strong className="font-semibold text-navy">{describeCondition(q.showIf!, parent, questions)}</strong>
            </span>
          )}
          {known && <span>Skipped if {known.number} was answered</span>}
          {answers > 0 && <span>{answers.toLocaleString("en-GB")} {answers === 1 ? "answer" : "answers"}</span>}
        </div>
      </div>
      <QuestionActions
        slug={section.slug}
        question={{ id: q.id, number: q.number, active: q.active, required: Boolean(q.required) }}
        answers={answers}
        followUps={followUps.map(({ id, label, active }) => ({ id, label, active }))}
        isFirst={isFirst}
        isLast={isLast}
      />
    </li>
  );
}

export function StatusBadge({ active }: { active: boolean }) {
  return (
    <Badge tone={active ? "blue" : "yellow"}>
      <span aria-hidden="true" className={cn("size-1.5 rounded-full", active ? "bg-blue" : "bg-yellow-strong")} />
      {active ? "Active" : "Inactive"}
    </Badge>
  );
}

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-navy">
      <Icon name="arrowLeft" size={17} /> {children}
    </Link>
  );
}
