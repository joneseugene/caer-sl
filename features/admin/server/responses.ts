import "server-only";
import { requireAdmin } from "@/features/auth/server";
import { findSection, optionLabel, type Survey } from "@/features/survey/questionnaire";
import { firstAnswer, getProgress, questionIndex, roleKeys } from "@/features/survey/questionnaire/summary";
import { getSubmissionRepository, type Submission, type SubmissionSort } from "@/features/survey/server/submission-repository";
import { getSurvey } from "@/features/survey/server/survey";
import { clampPage, type ListParams, type Page } from "@/lib/list-params";
import { toSubmissionFilter, type ResponseFilters } from "../lib/filters";

/** Every admin query checks the session itself, close to the data. */

export type ResponseRow = ReturnType<typeof toRow>;

function regionLabel(survey: Survey, answers: Record<string, unknown>) {
  const value = firstAnswer(answers, roleKeys(survey, "region"));
  const asked = questionIndex(survey).find(({ question }) => question.role === "region" && answers[question.id] === value);
  return value && asked ? optionLabel(asked.question, value) : value;
}

/** What lists show. The answers themselves stay on the server. */
function toRow(survey: Survey, { id, section: slug, answers, submittedAt }: Submission) {
  const section = findSection(survey, slug);
  return {
    id,
    reference: id.slice(0, 8),
    section,
    institution: firstAnswer(answers, roleKeys(survey, "name")),
    region: regionLabel(survey, answers),
    progress: section ? getProgress(section, answers) : { answered: 0, total: 0 },
    submittedAt,
  };
}

/** One page of responses: searched, filtered, sorted and cut by the database. */
export async function listResponses(list: ListParams<SubmissionSort>, filters: ResponseFilters): Promise<Page<ResponseRow>> {
  await requireAdmin();
  const [repository, survey] = await Promise.all([getSubmissionRepository(), getSurvey()]);
  const filter = toSubmissionFilter(filters, new Date(), list.search);
  const total = await repository.count(filter);
  const page = clampPage(list.page, total, list.pageSize);
  const rows = total
    ? await repository.list(filter, {
        sort: list.sort,
        direction: list.direction,
        limit: list.pageSize,
        offset: (page - 1) * list.pageSize,
      })
    : [];
  return { rows: rows.map((r) => toRow(survey, r)), total, page, pageSize: list.pageSize };
}

export async function getLatestResponses(limit: number): Promise<ResponseRow[]> {
  await requireAdmin();
  const [repository, survey] = await Promise.all([getSubmissionRepository(), getSurvey()]);
  const rows = await repository.list({}, { sort: "submitted", direction: "desc", limit, offset: 0 });
  return rows.map((r) => toRow(survey, r));
}

export async function getResponse(id: string) {
  await requireAdmin();
  const submission = await (await getSubmissionRepository()).findById(id);
  return submission && { ...toRow(await getSurvey(), submission), answers: submission.answers };
}
