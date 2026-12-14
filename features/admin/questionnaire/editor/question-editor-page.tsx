import { notFound } from "next/navigation";
import { routes } from "@/config/routes";
import { allQuestions, type SurveySection } from "@/features/survey/questionnaire";
import { listUniversityOptions } from "@/features/survey/server/survey";
import { readParam, type RawParams } from "@/lib/list-params";
import { PageHeader } from "../../shared/page-header";
import { newDraft, questionToDraft } from "../draft";
import { BackLink } from "../section-builder-page";
import { getSectionForEditing } from "../server/queries";
import { QuestionEditor } from "./question-editor";

/** The next unused number, e.g. "A33". */
function nextNumber(section: SurveySection) {
  const used = allQuestions(section).map((q) => Number(q.number.replace(/\D/g, "")) || 0);
  return `${section.letter}${Math.max(0, ...used) + 1}`;
}

function placeOf(section: SurveySection, key: string) {
  const part = section.parts.find((p) => p.questions.some((q) => q.id === key))!;
  const index = part.questions.findIndex((q) => q.id === key);
  return { partId: part.id, after: part.questions[index - 1]?.id ?? "" };
}

export async function EditQuestionPage({ params }: { params: Promise<{ section: string; key: string }> }) {
  const { section: slug, key } = await params;
  const found = await getSectionForEditing(slug);
  const question = found && allQuestions(found.section).find((q) => q.id === key);
  if (!question) notFound();
  const { section, answers } = found;
  return (
    <>
      <BackLink href={routes.admin.section(slug)}>{section.title}</BackLink>
      <PageHeader title={`Edit ${question.number}`} description={question.label} />
      <QuestionEditor
        section={section}
        questionKey={key}
        initial={questionToDraft(question, placeOf(section, key))}
        answers={answers[key] ?? 0}
        universities={await listUniversityOptions()}
      />
    </>
  );
}

type NewQuestionPageProps = { params: Promise<{ section: string }>; searchParams: Promise<RawParams> };

export async function NewQuestionPage({ params, searchParams }: NewQuestionPageProps) {
  const [{ section: slug }, raw] = await Promise.all([params, searchParams]);
  const found = await getSectionForEditing(slug);
  if (!found || found.section.parts.length === 0) notFound();
  const { section } = found;
  const copied = allQuestions(section).find((q) => q.id === readParam(raw, "copy"));
  const part = section.parts.find((p) => p.id === readParam(raw, "part")) ?? section.parts[0];
  const number = nextNumber(section);

  const initial = copied
    ? {
        ...questionToDraft(copied, { ...placeOf(section, copied.id), after: copied.id }),
        number,
        role: "" as const,
        active: true,
      }
    : newDraft({ partId: part.id, after: part.questions.at(-1)?.id ?? "" }, number);
  if (copied) {
    // A copy starts clean: its options are its own, without the ones that were removed.
    initial.options = initial.options.filter((o) => o.active).map((o) => ({ ...o, value: "" }));
    initial.columns = initial.columns.filter((c) => !c.retired);
  }

  return (
    <>
      <BackLink href={routes.admin.section(slug)}>{section.title}</BackLink>
      <PageHeader title="Add a question" description={copied ? `A copy of ${copied.number}` : undefined} />
      <QuestionEditor section={section} questionKey={null} initial={initial} answers={0} universities={await listUniversityOptions()} />
    </>
  );
}
