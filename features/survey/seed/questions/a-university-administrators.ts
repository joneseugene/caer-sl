import { maleFemaleTotal, regions, yesNo, yesNoPlanned, yesPartlyNo } from "../options";
import type { SeedSection } from "../types";

const ifTracerStudy = { question: "A13", anyOf: ["Formal tracer study"] };

export const sectionA: SeedSection = {
  section: "university-administrators",
  parts: [
    {
      title: "About your institution",
      questions: [
        { id: "A1", type: "single", list: "universities", other: true, label: "Name of institution" },
        {
          id: "A2", type: "single", label: "What type of institution is it?", other: true,
          options: ["Public university", "Private university", "Faith based university", "University college"],
        },
        { id: "A3", type: "single", label: "In which region is the main campus located?", options: regions },
        { id: "A4", type: "number", label: "In what year was the institution established?", min: 1800, max: 2100 },
        {
          id: "A5", type: "single", label: "What is your position in the institution?", other: true,
          options: [
            "Vice Chancellor or Principal",
            "Deputy Vice Chancellor or Deputy Principal",
            "Registrar",
            "Dean or Head of Faculty",
            "Director of Planning or Quality Assurance",
            "Head of Career Services or Alumni Office",
          ],
        },
        {
          id: "A6", type: "table", label: "How many students are enrolled in the current academic year?",
          rowHeader: "Level of study", columns: maleFemaleTotal, totalRow: true,
          rows: ["Diploma or HND", "Bachelor degree", "Master degree", "Doctorate"],
        },
        {
          id: "A7", type: "table", label: "Please give the following institutional figures.",
          rowHeader: "Item", columns: [{ id: "number", label: "Number", type: "number" }],
          rows: [
            "Faculties or schools",
            "Degree programmes offered",
            "Programmes accredited by the Tertiary Education Commission",
          ],
        },
        { id: "A8", type: "single", label: "Does the institution have a career services unit?", options: yesNoPlanned, inline: true },
        {
          id: "A9", type: "single", label: "Does the institution have an alumni office or a registered alumni association?",
          options: yesNoPlanned, inline: true,
        },
        {
          id: "A10", type: "rating", label: "How would you rate the employability of your graduates in the Sierra Leone labour market?",
          low: "Very low", high: "Very high",
        },
        { id: "A11", type: "text", multiline: true, label: "In your own words, what is the main obstacle to graduate employment in Sierra Leone?" },
      ],
    },
    {
      title: "Graduates, employment and research",
      questions: [
        { id: "A12", type: "text", label: "Reference cohort (academic year of graduation)", placeholder: "e.g. 2024/25", help: "Complete the two tables below for this cohort, one row for each faculty or school." },
        {
          id: "A12_T1", type: "table", label: "Table 1: Graduates traced and employed",
          rowHeader: "Faculty or school", maxRows: 30, totalRow: true,
          columns: [
            { id: "row", label: "Faculty or school", type: "text" },
            { id: "graduates", label: "Graduates", type: "number" },
            { id: "traced", label: "Graduates traced", type: "number", atMostColumn: "graduates" },
            { id: "work6", label: "In work within 6 months", type: "number", atMostColumn: "traced" },
            { id: "work12", label: "In work within 12 months", type: "number", atMostColumn: "traced" },
          ],
        },
        {
          id: "A12_zero", type: "text", multiline: true, showIf: { question: "A12_T1", test: "anyZero", anyOf: [] },
          label: "If a faculty recorded zero graduates traced or in work, what makes tracing difficult for it?",
        },
        {
          id: "A12_T2", type: "table", label: "Table 2: Status of graduates twelve months after graduation",
          help: "Each row should add up to that faculty's graduates in Table 1.",
          rowHeader: "Faculty or school", maxRows: 30, totalRow: true,
          columns: [
            { id: "row", label: "Faculty or school", type: "text" },
            { id: "employed", label: "Employed by others", type: "number" },
            { id: "selfEmployed", label: "Self employed", type: "number" },
            { id: "study", label: "Further study", type: "number" },
            { id: "unemployed", label: "Unemployed", type: "number" },
            { id: "unknown", label: "Status unknown", type: "number" },
          ],
        },
        {
          id: "A13", type: "multi", label: "How does the institution keep track of graduate employment?",
          options: [
            "Formal tracer study",
            "Alumni database or association records",
            "Phone or email follow up by departments",
            "Social media or messaging groups of graduates",
            "Feedback from employers",
            "Exit survey at graduation",
            "We do not track graduates",
          ],
          exclusive: ["We do not track graduates"],
        },
        { id: "A14_year", type: "number", label: "In what year was your most recent tracer study carried out?", min: 1950, max: 2100, showIf: ifTracerStudy },
        { id: "A14_rate", type: "number", label: "What percentage of the cohort responded to it?", min: 0, max: 100, decimal: true, unit: "%", showIf: ifTracerStudy },
        {
          id: "A15", type: "single", label: "How often does the institution collect graduate employment information?",
          options: ["Every year", "Every two years", "Less often than every two years", "Never"],
        },
        { id: "A15_link", type: "text", inputType: "url", label: "Link to your study or survey, if any", placeholder: "https://", showIf: { question: "A15", anyOf: ["Every year", "Every two years", "Less often than every two years"] } },
        {
          id: "A16", type: "single", label: "From your records, how long does the typical graduate take to get a first job?",
          options: ["Less than 3 months", "3 to 6 months", "7 to 12 months", "More than 12 months", "Records are not available"],
        },
        {
          id: "A17", type: "table", label: "Name the three programmes with the highest and the three with the lowest graduate employment in the reference cohort.",
          rowHeader: "Rank", rows: ["1", "2", "3"],
          columns: [
            { id: "highest", label: "Highest employment", type: "text" },
            { id: "lowest", label: "Lowest employment", type: "text" },
          ],
        },
        {
          id: "A18", type: "table", label: "Of the graduates in work, roughly what percentage are in each area?",
          help: "The total should be 100%.", rowHeader: "Area of work", totalRow: true,
          columnSumsTo: { column: "percent", value: 100 },
          columns: [{ id: "percent", label: "Percentage", type: "number", decimal: true }],
          rows: [
            "Private sector",
            "Government (Ministries, Departments and Agencies)",
            "Non governmental and international organisations",
            "Own business or self employment",
            "Teaching and education",
            "Outside Sierra Leone",
            "Not known",
          ],
        },
        {
          id: "A19", type: "single", label: "Do your programmes include a compulsory internship or industrial attachment?",
          options: ["Yes, in all programmes", "Yes, in some programmes", "No"],
        },
        {
          id: "A19_weeks", type: "number", label: "Usual length of the internship", unit: "weeks", min: 0, max: 104,
          showIf: { question: "A19", anyOf: ["Yes, in all programmes", "Yes, in some programmes"] },
        },
        { id: "A20_count", type: "number", label: "How many written partnership agreements (such as MoUs) does the institution have with employers?", min: 0 },
        { id: "A20_list", type: "text", multiline: true, label: "Please list the main ones.", showIf: { question: "A20_count", test: "more", anyOf: ["0"] } },
        { id: "A21", type: "single", label: "Does the institution consult employers on its curriculum, for example through an advisory board?", options: yesNo, inline: true },
        { id: "A21_year", type: "number", label: "In what year were the programmes last reviewed?", min: 1950, max: 2100 },
        {
          id: "A22", type: "multi", label: "Which employability services does the institution provide?",
          options: [
            "Career counselling",
            "Job fairs or employer visits",
            "CV writing and interview training",
            "Entrepreneurship training",
            "Business incubation or start up support",
            "Mentorship by alumni",
            "Job vacancy notice board or portal",
            "None of the above",
          ],
          exclusive: ["None of the above"],
        },
        { id: "A23", type: "number", label: "How many job fairs or employer engagement events were held in the last academic year?", min: 0 },
        { id: "A24", type: "number", label: "How many graduates from the reference cohort were later hired by your own institution in any role?", min: 0 },
        {
          id: "A25", type: "single", options: yesPartlyNo, inline: true,
          label: "Can the institution provide supporting records on request, such as the graduation list, a tracer study report or an alumni database extract?",
        },
        { id: "A26", type: "text", multiline: true, label: "What kind of support would help the institution track its graduates better?" },
        {
          id: "A27", type: "single", label: "Who mainly pays for students' final year projects or dissertations?",
          options: [
            "Students finance their own projects individually",
            "The institution funds the projects",
            "Costs are shared between students and the institution",
            "External partners or sponsors fund the projects",
          ],
        },
        {
          id: "A28", type: "single", label: "Does the institution support students to undertake research, rather than leaving them to finance a final year project on their own?",
          options: ["Yes, for all programmes", "Yes, for some programmes", "No", "Planned"],
        },
        {
          id: "A29", type: "multi", label: "What kind of research support is given to students?", other: true,
          showIf: { question: "A28", anyOf: ["Yes, for all programmes", "Yes, for some programmes"] },
          options: [
            "Research funding or grants",
            "Dedicated research supervisors",
            "Access to laboratories, libraries or equipment",
            "Data collection or fieldwork costs",
            "Stipends or research assistantships",
            "Support to publish or present at conferences",
            "Research training or methods courses",
            "None of the above",
          ],
          exclusive: ["None of the above"],
        },
        {
          id: "A30", type: "single", options: yesNoPlanned, inline: true,
          label: "Does the institution have a research grant dedicated to students, funded by government, development partners or other partners?",
        },
        {
          id: "A31", type: "multi", label: "What is the source of the student research grant?", other: true,
          showIf: { question: "A30", anyOf: ["Yes"] },
          options: ["Government", "Development partners or donors", "Private sector or industry", "Alumni or philanthropy", "Institution's own funds"],
        },
        {
          id: "A31_T3", type: "table", label: "Table 3: Student research grants in the last academic year",
          showIf: { question: "A30", anyOf: ["Yes"] }, rowHeader: "Source of funds", totalRow: true,
          rows: ["Government", "Development partners or donors", "Private sector or industry", "Alumni or philanthropy", "Institution's own funds", "Other"],
          columns: [
            { id: "grants", label: "Grants awarded", type: "number" },
            { id: "students", label: "Students supported", type: "number" },
            { id: "amount", label: "Total amount (USD)", type: "number", decimal: true },
          ],
        },
        { id: "A32", type: "text", multiline: true, label: "What would help the institution support more student research, and what are the main obstacles?" },
      ],
    },
  ],
};
