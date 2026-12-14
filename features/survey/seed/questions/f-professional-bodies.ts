import { retentionShares, yesNo, yesPartlyNo } from "../options";
import type { SeedSection } from "../types";

export const sectionF: SeedSection = {
  section: "professional-bodies",
  parts: [
    {
      title: "About your body",
      questions: [
        { id: "F1", type: "text", label: "Name of the body or association" },
        {
          id: "F2", type: "single", label: "What type of body is it?", other: true,
          options: ["Professional regulatory body", "Trade or industry association", "Chamber of commerce", "Employers group", "Labour union"],
        },
        { id: "F3", type: "text", label: "What is your position?" },
        { id: "F4_year", type: "number", label: "In what year was the body established?", min: 1800, max: 2100 },
        { id: "F4_members", type: "number", label: "Approximately how many members does it have?", min: 0 },
        { id: "F5", type: "text", multiline: true, label: "Which sectors or professions does the body cover?" },
        { id: "F6", type: "single", label: "Does the body keep a register or database of members that records their qualifications?", options: yesNo, inline: true },
        { id: "F7", type: "rating", label: "How would you rate the readiness of new graduates for work in your profession or industry?", low: "Very poor", high: "Very good" },
        { id: "F8", type: "text", multiline: true, label: "In your own words, what is the biggest challenge facing graduates who want to enter your profession or industry?" },
      ],
    },
    {
      title: "Graduates in your field",
      questions: [
        { id: "F9_graduates", type: "number", label: "In the last 12 months, how many new members or registrants were university graduates?", min: 0 },
        {
          id: "F9_local", showIf: { question: "F9_graduates", test: "more", anyOf: ["0"] }, type: "number", label: "How many of them came from Sierra Leonean universities?", min: 0,
          atMost: { question: "F9_graduates", message: "This can't be more than the number of graduate members." },
        },
        { id: "F10", type: "single", label: "Does the body accredit, recognise or inspect university programmes?", options: yesNo, inline: true },
        {
          id: "F11", type: "table", label: "If your body runs a licensing or qualifying examination, show the results of candidates from Sierra Leonean universities in the last examination.",
          rowHeader: "Institution", maxRows: 15, totalRow: true,
          columns: [
            { id: "row", label: "Institution", type: "university" },
            { id: "candidates", label: "Candidates", type: "number" },
            { id: "passed", label: "Passed", type: "number", atMostColumn: "candidates" },
          ],
        },
        { id: "F12", showIf: { question: "F9_graduates", test: "more", anyOf: ["0"] }, type: "single", label: "Of the new graduate members you admitted, roughly what share were in work in the profession within 12 months?", options: [...retentionShares, "Not known"] },
        {
          id: "F13", type: "single", label: "In your field, how does the number of graduates compare with the number of jobs available?",
          options: ["More graduates than jobs", "About balanced", "More jobs than graduates", "Not sure"],
        },
        { id: "F14", type: "text", multiline: true, label: "Which skills do new graduates in your field most often lack?" },
        { id: "F15", type: "single", label: "Does the body offer internships, pupillage, apprenticeships or other placements to new graduates?", options: yesNo, inline: true },
        { id: "F15_count", type: "number", label: "Number of graduates placed in the last 12 months", min: 0, showIf: { question: "F15", anyOf: ["Yes"] } },
        { id: "F16", type: "text", multiline: true, label: "Which universities prepare graduates best for your profession or industry? Name up to three." },
        { id: "F17", type: "single", label: "Can the body share anonymous data on graduate registration or employment to support the ranking?", options: yesPartlyNo, inline: true },
        { id: "F18", type: "text", multiline: true, label: "What should universities do to improve the employment prospects of their graduates in your field?" },
      ],
    },
  ],
};
