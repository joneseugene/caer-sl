import "server-only";
import { findSection, optionLabel, type Survey } from "@/features/survey/questionnaire";
import { firstAnswer, getProgress, questionIndex, roleKeys } from "@/features/survey/questionnaire/summary";
import type { Submission, SubmissionSort } from "@/features/survey/server/submission-repository.types";
import { clampPage, type ListParams, type Page } from "@/lib/list-params";
import { toSubmissionFilter, type ResponseFilters } from "../lib/filters";
import { getResultsOfSubmission, requireResults } from "./survey-access";

/** Every query checks what this person may see itself, close to the data. */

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
  const { repository, survey } = await requireResults();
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
  const { repository, survey } = await requireResults();
  const rows = await repository.list({}, { sort: "submitted", direction: "desc", limit, offset: 0 });
  return rows.map((r) => toRow(survey, r));
}

export async function getResponse(id: string) {
  const results = await getResultsOfSubmission(id);
  const submission = await results?.repository.findById(id);
  return results && submission ? { ...toRow(results.survey, submission), answers: submission.answers } : null;
}
